"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { cache } from "react";

type ThemeRecord = {
  id: string;
  title: string;
  description: string | null;
  task_count: number | null;
  created_at: string;
  creator_id: string;
};

type RoomRecord = {
  id: string;
  room_code: string;
  status: string;
  creator_id: string | null;
  player1_id: string | null;
  player2_id: string | null;
  player1_nickname: string | null;
  player2_nickname: string | null;
  player1_theme_id: string | null;
  player2_theme_id: string | null;
  created_at: string;
};

async function requireUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    throw new Error("未登录，无法执行该操作");
  }
  return { supabase, user: data.user } as const;
}

function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 去除易混淆字符
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// 【性能优化】使用React cache进行请求级缓存，同一个请求内多次调用只查询一次
const _listAvailableThemesCached = cache(async (userId: string): Promise<{ data: ThemeRecord[]; error?: string }> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("themes")
    .select("id,title,description,task_count,created_at,creator_id")
    .eq("creator_id", userId)
    .order("created_at", { ascending: false });
  if (error) return { data: [], error: error.message };

  const list = (data ?? []) as ThemeRecord[];
  return { data: list };
});

export async function listAvailableThemes(): Promise<{ data: ThemeRecord[]; error?: string }> {
  const { user } = await requireUser();
  return _listAvailableThemesCached(user.id);
}

export async function getRoomById(id: string): Promise<{ data: RoomRecord | null; error?: string }> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("rooms")
    .select(
      "id,room_code,status,creator_id,player1_id,player2_id,player1_nickname,player2_nickname,player1_theme_id,player2_theme_id,created_at",
    )
    .eq("id", id)
    .single();
  if (error) return { data: null, error: error.message };
  return { data: data as RoomRecord };
}

export async function createRoom(formData: FormData): Promise<void> {
  const { supabase, user } = await requireUser();
  const player1ThemeId = String(formData.get("player1_theme_id") ?? "").trim();
  if (!player1ThemeId) throw new Error("请选择一个主题");

  // 读取昵称快照（可选）
  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", user.id)
    .maybeSingle();

  const code = generateRoomCode();
  const { data: room, error } = await supabase
    .from("rooms")
    .insert({
      room_code: code,
      creator_id: user.id,
      player1_id: user.id,
      player1_nickname: profile?.nickname ?? null,
      player1_theme_id: player1ThemeId,
      status: "waiting",
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  revalidatePath("/lobby");
  redirect(`/lobby/${room.id}`);
}

export async function joinRoom(formData: FormData): Promise<void> {
  const { supabase, user } = await requireUser();
  // 忽略大小写：统一转换为大写
  const roomCode = String(formData.get("room_code") ?? "").trim().toUpperCase();
  const myThemeId = String(formData.get("player2_theme_id") ?? "").trim();
  if (!roomCode) {
    redirect(`/lobby?error=${encodeURIComponent("请输入房间码")}`);
  }
  if (!myThemeId) {
    redirect(`/lobby?error=${encodeURIComponent("请选择一个主题")}`);
  }

  // 找到等待中的房间
  const { data: room, error: fetchErr } = await supabase
    .from("rooms")
    .select("id,status,player2_id")
    .eq("room_code", roomCode)
    .eq("status", "waiting")
    .maybeSingle();
  if (fetchErr) {
    redirect(`/lobby?error=${encodeURIComponent(fetchErr.message)}`);
  }
  if (!room) {
    redirect(`/lobby?error=${encodeURIComponent("房间不存在或已开始")}`);
  }
  if ((room as any).player2_id) {
    redirect(`/lobby?error=${encodeURIComponent("房间已满员")}`);
  }

  // 昵称快照（可选）
  const { data: profile } = await supabase
    .from("profiles")
    .select("nickname")
    .eq("id", user.id)
    .maybeSingle();

  // 加入并设置主题（满足 rooms_update_join_waiting 的条件）
  const { data: updated, error } = await supabase
    .from("rooms")
    .update({
      player2_id: user.id,
      player2_nickname: profile?.nickname ?? null,
      player2_theme_id: myThemeId,
    })
    .eq("id", room.id)
    .eq("status", "waiting")
    .is("player2_id", null)
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  revalidatePath(`/lobby/${updated.id}`);
  redirect(`/lobby/${updated.id}`);
}

export async function setMyTheme(formData: FormData): Promise<void> {
  const { supabase, user } = await requireUser();
  const roomId = String(formData.get("room_id") ?? "");
  const themeId = String(formData.get("theme_id") ?? "");
  if (!roomId) throw new Error("缺少房间 ID");
  if (!themeId) throw new Error("请选择主题");

  const { data: room, error: fetchErr } = await supabase
    .from("rooms")
    .select("player1_id,player2_id")
    .eq("id", roomId)
    .single();
  if (fetchErr) throw new Error(fetchErr.message);

  const patch =
    user.id === room.player1_id
      ? { player1_theme_id: themeId }
      : { player2_theme_id: themeId };

  const { error } = await supabase
    .from("rooms")
    .update(patch)
    .eq("id", roomId);
  if (error) throw new Error(error.message);
  revalidatePath(`/lobby/${roomId}`);
}

/**
 * 【权限控制】退出房间
 * - 如果是房主（player1）退出且有房员（player2），则转移房主权限
 * - 如果是房员（player2）退出，只移除该玩家
 * - 如果房间变空，删除房间
 */
export async function leaveRoom(roomId: string): Promise<void> {
  const { supabase, user } = await requireUser();

  const { data: room, error: fetchErr } = await supabase
    .from("rooms")
    .select("id,player1_id,player2_id,player1_nickname,player2_nickname,player1_theme_id,player2_theme_id,status")
    .eq("id", roomId)
    .single();

  if (fetchErr || !room) {
    // 房间不存在或已删除，直接返回
    return;
  }

  const iAmPlayer1 = user.id === room.player1_id;
  const iAmPlayer2 = user.id === room.player2_id;

  if (!iAmPlayer1 && !iAmPlayer2) {
    // 不是房间成员，直接返回
    return;
  }

  // 【场景1】房主（player1）退出
  if (iAmPlayer1) {
    if (room.player2_id) {
      // 有房员，转移房主权限：player2 -> player1
      const { error: transferErr } = await supabase
        .from("rooms")
        .update({
          player1_id: room.player2_id,
          player1_nickname: room.player2_nickname,
          player1_theme_id: room.player2_theme_id,
          player2_id: null,
          player2_nickname: null,
          player2_theme_id: null,
        })
        .eq("id", roomId);

      if (transferErr) console.error("转移房主权限失败:", transferErr);
    } else {
      // 没有房员，删除房间
      const { error: deleteErr } = await supabase
        .from("rooms")
        .delete()
        .eq("id", roomId);

      if (deleteErr) console.error("删除房间失败:", deleteErr);
    }
  }
  // 【场景2】房员（player2）退出
  else if (iAmPlayer2) {
    const { error: leaveErr } = await supabase
      .from("rooms")
      .update({
        player2_id: null,
        player2_nickname: null,
        player2_theme_id: null,
      })
      .eq("id", roomId);

    if (leaveErr) console.error("退出房间失败:", leaveErr);
  }

  revalidatePath("/lobby");
  revalidatePath(`/lobby/${roomId}`);
}

export async function startGame(formData: FormData): Promise<void> {
  const { supabase, user } = await requireUser();
  const roomId = String(formData.get("room_id") ?? "");
  if (!roomId) throw new Error("缺少房间 ID");

  const { data: room, error: fetchErr } = await supabase
    .from("rooms")
    .select(
      "id,status,player1_id,player2_id,player1_theme_id,player2_theme_id",
    )
    .eq("id", roomId)
    .single();
  if (fetchErr) throw new Error(fetchErr.message);

  // 【权限控制】只有房主（player1）才能开始游戏
  if (user.id !== room.player1_id) {
    throw new Error("只有房主才能开始游戏");
  }

  if (room.status !== "waiting") throw new Error("房间状态不可开始");
  if (!room.player1_id || !room.player2_id) throw new Error("玩家未齐");
  if (!room.player1_theme_id || !room.player2_theme_id) throw new Error("主题未齐");

  const starter = Math.random() < 0.5 ? room.player1_id : room.player2_id;

  // 初始化棋盘特殊格（0-based 索引）：

  const starIndices = [2, 4, 6, 8, 9, 11,12, 15, 22, 25, 27, 31,  36, 37, 40, 41, 43];
  const trapIndices = [3, 14, 19, 33, 42, 46, 47];
  const specialCells: Record<number, "star" | "trap"> = {};
  for (const i of starIndices) specialCells[i] = "star";
  for (const i of trapIndices) specialCells[i] = "trap";

  const { data: session, error: insertErr } = await supabase
    .from("game_sessions")
    .insert({
      room_id: room.id,
      player1_id: room.player1_id,
      player2_id: room.player2_id,
      current_player_id: starter,
      status: "playing",
      game_state: {
        player1_position: 0,
        player2_position: 0,
        board_size: 49,
        special_cells: specialCells,
      },
    })
    .select("id")
    .single();
  if (insertErr) throw new Error(insertErr.message);

  const { error: updateErr } = await supabase
    .from("rooms")
    .update({ status: "playing" })
    .eq("id", room.id);
  if (updateErr) throw new Error(updateErr.message);

  revalidatePath(`/game`);
  redirect(`/game`);
}