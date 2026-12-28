/*
 * LODE RUNNER · APPLE II TRIBUTE — 捐助与联系方式配置（作者维护）
 *
 * alipayQr：支付宝收款码图片路径（推荐放到 assets/alipay-qr.png，也支持 jpg / webp）。
 *           留空字符串表示暂不展示收款码；图片不存在或加载失败时界面会自动显示「即将补充」。
 * paypal  ：PayPal 收款链接（例如 'https://paypal.me/yunwu999'），海外用户推荐渠道。
 *           留空字符串表示 PayPal 通道尚未开通，界面会自动显示「即将开通」。
 * kofi    ：可选，Ko-fi 页面链接（例如 'https://ko-fi.com/yunwu999'），以 PayPal 提现为后端的海外打赏页。
 *
 * 修改本文件后运行 `python tools/build_single.py` 重新生成单文件版即可同步。
 */
window.LODE_DONATE = {
  author: '云雾',
  alipayQr: 'assets/alipay-qr.png',
  paypal: 'https://paypal.me/135817',
  kofi: '',
};
