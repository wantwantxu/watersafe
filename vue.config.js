/*
 * @Author: 向上的阳光李子
 * @Date: 2024-06-14 16:15:38
 * @LastEditTime: 2024-08-09 16:59:54
 * @Description: vue 配置页
 * @FastButton: ctrl+win+i, ctrl+win+t
 */
const path = require("path");
function resolve(dir) {
  return path.join(__dirname, dir);
}
const { defineConfig } = require("@vue/cli-service");
module.exports = defineConfig({
  chainWebpack: (config) => {
    config.resolve.alias.set("@", resolve("./src"));
  },
  css: {
    extract: true, // 确保 CSS 被提取到单独文件中
    loaderOptions: {
      sass: {
        additionalData: `
        @import "@/styles/common.scss";
      `,
      },
      less: {
        // 配置Less，@/ 是src/ 的别名， 这里可以写一些全局的less变量和mixin
        // additionalData: `@import "@/styles/variables.less";`
      },
    },
  },
  configureWebpack: {
    optimization: {
      splitChunks: {
        cacheGroups: {
          styles: {
            name: "styles",
            test: /\.css$/,
            chunks: "all",
            enforce: true,
          },
        },
      },
    },
  },
  transpileDependencies: true,
});
