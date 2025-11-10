import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function HelpPage() {
  return (
    <>
      {/* 【布局优化】统一布局，固定顶部导航，内容可滚动 */}
      <div className="max-w-md mx-auto h-svh flex flex-col">
        {/* 顶部固定区域 */}
        <div className="flex-shrink-0 px-6 pt-6 pb-4">
          <div className="flex items-center justify-between h-10">
            <Link href="/profile" className="w-10 h-10 glass rounded-xl flex items-center justify-center hover:bg-white/10 transition-all" aria-label="返回我的">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h2 className="text-xl font-bold">帮助中心</h2>
            <div className="w-10" />
          </div>
        </div>

        {/* 可滚动内容区域 */}
        <div className="flex-1 min-h-0 overflow-y-auto px-6 pb-24">
          <div className="space-y-4 pt-6">
          <div className="glass rounded-2xl p-6">
            <h3 className="font-semibold mb-2">Q：账户密码不知道怎么办？</h3>
            <p className="text-sm text-gray-300">
              右上角昵称右边复制图标点击一下即可复制账户密码，这是存储在浏览器上的，数据库中存储的是加密后的密码，所以不需要担心密码泄露。因为没有邮箱验证所以不提供密码找回，好在账户也不重要。
            </p>
          </div>

          <div className="glass rounded-2xl p-6">
            <h3 className="font-semibold mb-2">Q：游戏怎么玩？</h3>
            <p className="text-sm text-gray-300">
              填写用户偏好 → 添加自定义题库 → 创建房间/加入房间 → 开始游戏。
            </p>
          </div>

          <div className="glass rounded-2xl p-6">
            <h3 className="font-semibold mb-2">Q：用户隐私如何保护？</h3>
            <p className="text-sm text-gray-300">
              邮箱密码可以随机生成，一定程度上是匿名的。另外后续会提供源码，更高私密需求的可以私有化部署。
            </p>
          </div>
          </div>
        </div>
      </div>
    </>
  );
}