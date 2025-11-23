// 响应工具函数

// 成功响应
exports.successResponse = (res, data = null, message = 'success') => {
  return res.json({
    code: 0,
    message,
    data
  });
};

// 错误响应
exports.errorResponse = (res, message = 'error', code = 1) => {
  return res.json({
    code,
    message
  });
};

// 分页响应
exports.paginatedResponse = (res, list, page, pageSize, total) => {
  const totalPage = Math.ceil(total / pageSize);
  
  return res.json({
    code: 0,
    message: 'success',
    data: {
      list,
      page,
      pageSize,
      total_page: totalPage,
      total_rows: total
    }
  });
};