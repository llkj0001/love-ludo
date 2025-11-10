export default function ThemesLoading() {
  return (
    <div className="max-w-md mx-auto min-h-svh flex flex-col pb-24">
      <div className="px-6 pt-8 pb-6">
        {/* 标题骨架 */}
        <div className="h-9 w-32 bg-white/10 rounded animate-pulse mb-6" />
        
        {/* 创建按钮骨架 */}
        <div className="h-12 w-full bg-white/10 rounded-2xl animate-pulse mb-6" />

        {/* 主题列表骨架 */}
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="h-5 w-32 bg-white/10 rounded animate-pulse mb-2" />
                  <div className="h-4 w-20 bg-white/10 rounded animate-pulse" />
                </div>
                <div className="w-5 h-5 bg-white/10 rounded animate-pulse" />
              </div>
              <div className="h-4 w-full bg-white/10 rounded animate-pulse mt-2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

