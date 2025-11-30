#!/bin/bash

# API 测试脚本
BASE_URL="http://localhost:3001"

echo "🚀 开始测试后端 API 接口..."
echo "================================"

# 1. 测试健康检查
echo "1. 测试健康检查接口..."
curl -s -X GET "${BASE_URL}/health" | jq .
echo ""

# 2. 测试登录接口
echo "2. 测试登录接口..."
curl -s -X POST "${BASE_URL}/zhuque/api/common/login" \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "123456"}' | jq .
echo ""

# 3. 测试获取登录信息
echo "3. 测试获取登录信息..."
curl -s -X GET "${BASE_URL}/zhuque/api/common/login/info" | jq .
echo ""

# 4. 测试获取登录状态
echo "4. 测试获取登录状态..."
curl -s -X GET "${BASE_URL}/zhuque/api/common/login/status" | jq .
echo ""

# 5. 测试获取会话列表
echo "5. 测试获取会话列表..."
curl -s -X POST "${BASE_URL}/zhuque/api/conversation/list" \
  -H "Content-Type: application/json" \
  -d '{"page": 1, "page_size": 10}' | jq .
echo ""

# 6. 测试创建新会话
echo "6. 测试创建新会话..."
curl -s -X POST "${BASE_URL}/zhuque/api/conversation/create" \
  -H "Content-Type: application/json" \
  -d '{
    "wx_userid": "user_test_001",
    "wx_corp_id": "corp_001",
    "nickname": "测试用户",
    "avatar": "https://example.com/avatar.jpg"
  }' | jq .
echo ""

# 7. 测试获取会话消息
echo "7. 测试获取会话消息..."
curl -s -X GET "${BASE_URL}/zhuque/api/conversation/1/messages?page=1&page_size=20" | jq .
echo ""

# 8. 测试发送消息
echo "8. 测试发送消息..."
curl -s -X POST "${BASE_URL}/zhuque/api/message/send" \
  -H "Content-Type: application/json" \
  -d '{
    "conv_id": 1,
    "content": "这是一条测试消息",
    "msg_type": "TEXT",
    "local_id": "local_123456"
  }' | jq .
echo ""

# 9. 测试获取上传配置
echo "9. 测试获取上传配置..."
curl -s -X GET "${BASE_URL}/zhuque/api/upload/config" | jq .
echo ""

# 10. 测试获取上传历史
echo "10. 测试获取上传历史..."
curl -s -X GET "${BASE_URL}/zhuque/api/upload/history?page=1&page_size=10" | jq .
echo ""

echo "================================"
echo "✅ API 接口测试完成！"
echo "📝 注意：文件上传测试需要手动进行，可以使用 Postman 或 curl 命令"
echo "🔧 示例文件上传命令："
echo "curl -X POST \"${BASE_URL}/zhuque/api/upload/single\" -F \"file=@/path/to/your/file.jpg\""