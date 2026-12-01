const successResponse = (resOrData, dataOrMessage, statusCodeOrMessage = 200) => {
  if (resOrData && typeof resOrData.status === 'function') {
    return resOrData.status(statusCodeOrMessage || 200).json({
      success: true,
      data: dataOrMessage,
    });
  }
  return {
    success: true,
    data: resOrData,
    message: typeof dataOrMessage === 'string' ? dataOrMessage : undefined,
  };
};

const paginatedResponse = (resOrData, dataOrPagination, paginationOrMessage, statusCode = 200) => {
  if (resOrData && typeof resOrData.status === 'function') {
    return resOrData.status(statusCode || 200).json({
      success: true,
      data: dataOrPagination,
      pagination: paginationOrMessage,
    });
  }
  return {
    success: true,
    data: resOrData,
    pagination: dataOrPagination,
    message: typeof paginationOrMessage === 'string' ? paginationOrMessage : undefined,
  };
};

const errorResponse = (resOrMessage, messageOrStatusCode = 400, statusCode = 400) => {
  if (resOrMessage && typeof resOrMessage.status === 'function') {
    return resOrMessage.status(statusCode || 400).json({
      success: false,
      message: messageOrStatusCode,
    });
  }
  return {
    success: false,
    message: typeof resOrMessage === 'string' ? resOrMessage : 'An error occurred',
  };
};

module.exports = { successResponse, errorResponse, paginatedResponse };
