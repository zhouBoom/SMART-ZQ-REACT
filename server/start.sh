#!/bin/bash

# 启动脚本
echo "正在启动SMART-ZQ-REACT本地服务..."

# 检查是否安装了依赖
if [ ! -d "node_modules" ]; then
  echo "未检测到依赖，正在安装..."
  npm install
  if [ $? -ne 0 ]; then
    echo "安装依赖失败，请检查网络或npm配置"
    exit 1
  fi
fi

# 启动服务
echo "启动服务中..."
npm start