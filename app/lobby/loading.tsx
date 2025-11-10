export default function LobbyLoading() {
  return (
    <div className="max-w-md mx-auto h-svh flex flex-col">
      {/* 顶部固定区域骨架 */}
      <div className="flex-shrink-0 px-6 pt-6 pb-4">
        {/* 顶部提示小字骨架 */}
        <div className="h-4 w-48 mx-auto bg-white/10 rounded animate-pulse mb-2" />

        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="h-8 w-24 bg-white/10 rounded animate-pulse mb-2" />
            <div className="h-4 w-32 bg-white/10 rounded animate-pulse" />
          </div>
          <div className="w-10 h-10 bg-white/10 rounded-xl animate-pulse" />
        </div>
      </div>

      {/* 可滚动内容区域骨架 */}
      <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-24">
        <div className="space-y-6 pt-2">
        {/* 创建房间卡片骨架 */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-white/10 rounded-lg animate-pulse" />
            <div className="h-6 w-24 bg-white/10 rounded animate-pulse" />
          </div>
          <div className="h-4 w-full bg-white/10 rounded animate-pulse mb-4" />
          
          <div className="space-y-4">
            <div>
              <div className="h-4 w-20 bg-white/10 rounded animate-pulse mb-2" />
              <div className="h-12 w-full bg-white/10 rounded-xl animate-pulse" />
            </div>
            <div className="h-12 w-full bg-white/10 rounded-xl animate-pulse" />
          </div>
        </div>

        {/* 加入房间卡片骨架 */}
        <div className="glass rounded-2xl p-6">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-white/10 rounded-lg animate-pulse" />
            <div className="h-6 w-24 bg-white/10 rounded animate-pulse" />
          </div>
          <div className="h-4 w-full bg-white/10 rounded animate-pulse mb-4" />
          
          <div className="space-y-4">
            <div>
              <div className="h-4 w-20 bg-white/10 rounded animate-pulse mb-2" />
              <div className="h-12 w-full bg-white/10 rounded-xl animate-pulse" />
            </div>
            <div>
              <div className="h-4 w-16 bg-white/10 rounded animate-pulse mb-2" />
              <div className="h-12 w-full bg-white/10 rounded-xl animate-pulse" />
            </div>
            <div className="h-12 w-full bg-white/10 rounded-xl animate-pulse" />
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}

