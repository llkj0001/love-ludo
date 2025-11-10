import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureProfile } from "@/lib/profile";
import fs from "node:fs/promises";
import path from "node:path";

type ThemeTemplate = {
  title: string;
  description?: string;
  type?: string;
  task_count?: number;
  tasks: string[];
};

export async function POST(_req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData?.user) {
      return NextResponse.json({ error: "未登录或会话失效" }, { status: 401 });
    }
    const userId = userData.user.id;

    // 确保存在昵称档案（首次登陆自动生成）
    try {
      await ensureProfile();
    } catch (e) {
      // 忽略档案初始化失败，不影响题库导入
      console.warn("ensureProfile failed:", e);
    }

    // 读取题库模板
    const filePath = path.join(process.cwd(), "lib", "tasks.json");
    const content = await fs.readFile(filePath, "utf-8");
    const templates: ThemeTemplate[] = JSON.parse(content);

    // 【优化1】批量查询所有已存在的主题，避免N次单独查询
    const templateTitles = templates.map(tpl => tpl.title);
    const { data: existingThemes } = await supabase
      .from("themes")
      .select("id, title, task_count")
      .eq("creator_id", userId)
      .in("title", templateTitles);

    const existingThemeMap = new Map(
      (existingThemes || []).map(theme => [theme.title, theme])
    );

    // 【优化2】批量插入所有不存在的主题
    const newThemes = templates
      .filter(tpl => !existingThemeMap.has(tpl.title))
      .map(tpl => ({
        title: tpl.title,
        description: tpl.description ?? null,
        creator_id: userId,
        is_public: false,
        task_count: tpl.tasks?.length ?? 0,
      }));

    if (newThemes.length > 0) {
      const { data: insertedThemes, error: insertThemeErr } = await supabase
        .from("themes")
        .insert(newThemes)
        .select("id, title, task_count");

      if (insertThemeErr) {
        return NextResponse.json({ error: insertThemeErr.message }, { status: 500 });
      }

      // 把新插入的主题也加到map里
      (insertedThemes || []).forEach(theme => {
        existingThemeMap.set(theme.title, theme);
      });
    }

    // 现在所有主题都在existingThemeMap里了
    const allThemes = new Map(
      templates.map(tpl => {
        const theme = existingThemeMap.get(tpl.title);
        return [tpl.title, theme];
      }).filter(([_, theme]) => theme !== undefined) as Array<[string, any]>
    );

    // 【优化3】批量查询哪些主题已经有任务了，避免N次count查询
    const allThemeIds = Array.from(allThemes.values()).map(t => t.id);
    const { data: existingTasks } = await supabase
      .from("tasks")
      .select("theme_id")
      .in("theme_id", allThemeIds);

    const themesWithTasks = new Set(
      (existingTasks || []).map(task => task.theme_id)
    );

    // 【优化4】准备批量插入所有任务
    const allTasksToInsert: any[] = [];
    const results: Array<{ title: string; themeId: string; task_count: number }> = [];

    for (const tpl of templates) {
      const theme = allThemes.get(tpl.title);
      if (!theme) continue;

      const themeId = theme.id;
      const taskCount = tpl.tasks?.length ?? 0;

      // 如果该主题还没有任务，准备插入
      if (!themesWithTasks.has(themeId) && taskCount > 0) {
        const tasksForTheme = tpl.tasks.map((desc, idx) => ({
          theme_id: themeId,
          description: desc,
          type: "interaction",
          order_index: idx,
          is_ai_generated: false,
        }));
        allTasksToInsert.push(...tasksForTheme);
      }

      results.push({
        title: tpl.title,
        themeId: themeId,
        task_count: taskCount
      });
    }

    // 【优化5】一次性批量插入所有任务，而不是循环插入
    if (allTasksToInsert.length > 0) {
      const { error: insertTasksErr } = await supabase
        .from("tasks")
        .insert(allTasksToInsert);

      if (insertTasksErr) {
        return NextResponse.json({ error: insertTasksErr.message }, { status: 500 });
      }
    }

    return NextResponse.json({ ok: true, results });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "初始化默认题库失败" }, { status: 500 });
  }
}