export default function ProfileLoading() {
  return (
    <div className="max-w-md mx-auto h-svh flex flex-col">
      {/* 顶部固定区域骨架 */}
      <div className="flex-shrink-0 px-6 pt-8 pb-4">
        {/* 标题骨架 */}
        <div className="h-9 w-24 bg-white/10 rounded animate-pulse mb-6" />

        {/* 个人信息卡片骨架 */}
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1 mr-3">
              <div className="h-6 w-32 bg-white/10 rounded animate-pulse" />
            </div>
            <div className="w-10 h-10 bg-white/10 rounded-xl animate-pulse" />
          </div>
          <div className="h-3 w-48 bg-white/10 rounded animate-pulse" />
        </div>
      </div>

      {/* 可滚动内容区域骨架 */}
      <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-24">
        <div className="space-y-3 pt-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="w-full flex items-center justify-between p-5 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white/10 rounded-2xl animate-pulse" />
              <div className="h-5 w-24 bg-white/10 rounded animate-pulse" />
            </div>
            <div className="w-5 h-5 bg-white/10 rounded animate-pulse" />
          </div>
        ))}

        {/* 退出登录按钮骨架 */}
        <div className="w-full rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-5">
          <div className="h-10 w-full bg-white/10 rounded animate-pulse" />
        </div>
        </div>
      </div>
    </div>
  );
}

