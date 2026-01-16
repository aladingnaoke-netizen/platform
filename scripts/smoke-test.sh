#!/bin/bash

# ==============================================================================
# CollectHub Smoke Test Script
# ==============================================================================

set -e

echo "=========================================="
echo "CollectHub 烟雾测试"
echo "=========================================="

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
API_URL="http://localhost:3001/api/v1"
WEB_URL="http://localhost:5000"
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# 测试结果数组
declare -a TEST_RESULTS

# 测试函数
run_test() {
  local test_name=$1
  local test_command=$2
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  
  echo -n "测试 $TOTAL_TESTS: $test_name ... "
  
  if eval "$test_command" > /dev/null 2>&1; then
    echo -e "${GREEN}✓ PASSED${NC}"
    TEST_RESULTS+=("✓ $test_name: PASSED")
    PASSED_TESTS=$((PASSED_TESTS + 1))
  else
    echo -e "${RED}✗ FAILED${NC}"
    TEST_RESULTS+=("✗ $test_name: FAILED")
    FAILED_TESTS=$((FAILED_TESTS + 1))
  fi
}

echo ""
echo "🔍 服务可用性测试"
echo "=========================================="

run_test "API Health Check" "curl -f -s $API_URL/health"
run_test "Web Frontend Access" "curl -f -s $WEB_URL"

echo ""
echo "🔍 API 端点测试"
echo "=========================================="

run_test "Get Products" "curl -f -s $API_URL/products"
run_test "Get Listings" "curl -f -s $API_URL/listings/search"

echo ""
echo "🔍 数据完整性测试"
echo "=========================================="

# 测试产品数据
PRODUCT_COUNT=$(curl -s $API_URL/products | grep -o '"total":[0-9]*' | cut -d':' -f2)
if [ "$PRODUCT_COUNT" -ge 10 ]; then
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -n "测试 $TOTAL_TESTS: 产品数量 >= 10 ... "
  echo -e "${GREEN}✓ PASSED${NC} (实际: $PRODUCT_COUNT)"
  TEST_RESULTS+=("✓ 产品数量: PASSED (实际: $PRODUCT_COUNT)")
  PASSED_TESTS=$((PASSED_TESTS + 1))
else
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -n "测试 $TOTAL_TESTS: 产品数量 >= 10 ... "
  echo -e "${RED}✗ FAILED${NC} (实际: $PRODUCT_COUNT)"
  TEST_RESULTS+=("✗ 产品数量: FAILED (实际: $PRODUCT_COUNT)")
  FAILED_TESTS=$((FAILED_TESTS + 1))
fi

# 测试上架商品数据
LISTINGS_COUNT=$(curl -s "$API_URL/listings/search?limit=100" | grep -o '"total":[0-9]*' | cut -d':' -f2)
if [ "$LISTINGS_COUNT" -ge 10 ]; then
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -n "测试 $TOTAL_TESTS: 上架商品数量 >= 10 ... "
  echo -e "${GREEN}✓ PASSED${NC} (实际: $LISTINGS_COUNT)"
  TEST_RESULTS+=("✓ 上架商品数量: PASSED (实际: $LISTINGS_COUNT)")
  PASSED_TESTS=$((PASSED_TESTS + 1))
else
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -n "测试 $TOTAL_TESTS: 上架商品数量 >= 10 ... "
  echo -e "${RED}✗ FAILED${NC} (实际: $LISTINGS_COUNT)"
  TEST_RESULTS+=("✗ 上架商品数量: FAILED (实际: $LISTINGS_COUNT)")
  FAILED_TESTS=$((FAILED_TESTS + 1))
fi

echo ""
echo "🔍 响应时间测试"
echo "=========================================="

# 测试 API 响应时间
API_RESPONSE_TIME=$(curl -o /dev/null -s -w '%{time_total}' $API_URL/health)
echo "API Health 响应时间: ${API_RESPONSE_TIME}s"
API_TIME_MS=$(echo "$API_RESPONSE_TIME" | awk '{print int($1 * 1000)}')
if [ "$API_TIME_MS" -lt 300 ]; then
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -n "测试 $TOTAL_TESTS: API 响应时间 < 300ms ... "
  echo -e "${GREEN}✓ PASSED${NC} (${API_TIME_MS}ms)"
  TEST_RESULTS+=("✓ API 响应时间: PASSED (${API_TIME_MS}ms)")
  PASSED_TESTS=$((PASSED_TESTS + 1))
else
  TOTAL_TESTS=$((TOTAL_TESTS + 1))
  echo -n "测试 $TOTAL_TESTS: API 响应时间 < 300ms ... "
  echo -e "${RED}✗ FAILED${NC} (${API_TIME_MS}ms)"
  TEST_RESULTS+=("✗ API 响应时间: FAILED (${API_TIME_MS}ms)")
  FAILED_TESTS=$((FAILED_TESTS + 1))
fi

echo ""
echo "=========================================="
echo "测试结果汇总"
echo "=========================================="
echo -e "总测试数: $TOTAL_TESTS"
echo -e "${GREEN}通过: $PASSED_TESTS${NC}"
if [ $FAILED_TESTS -gt 0 ]; then
  echo -e "${RED}失败: $FAILED_TESTS${NC}"
else
  echo -e "失败: $FAILED_TESTS"
fi

echo ""
echo "详细结果:"
for result in "${TEST_RESULTS[@]}"; do
  echo "  $result"
done

echo ""
if [ $FAILED_TESTS -eq 0 ]; then
  echo -e "${GREEN}=========================================="
  echo "✅ 所有测试通过！"
  echo "==========================================${NC}"
  exit 0
else
  echo -e "${RED}=========================================="
  echo "❌ 有测试失败，请检查！"
  echo "==========================================${NC}"
  exit 1
fi
