/**
 * 通用指数退避重试工具函数
 * 用于网络请求失败时的自动重试
 */
import logger from './logger.js';

/**
 * 指数退避重试执行函数
 * @param {Function} fn - 需要重试的异步函数
 * @param {number} maxRetries - 最大重试次数，默认 3 次
 * @param {number} baseDelay - 基础延迟毫秒数，默认 1000ms
 * @returns {Promise<any>} - 函数执行结果
 * @throws {Error} - 所有重试均失败后抛出最后一个错误
 */
export async function retryWithBackoff(fn, maxRetries = 3, baseDelay = 1000) {
  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await fn();
      return result;
    } catch (error) {
      lastError = error;

      if (attempt < maxRetries) {
        // 指数退避：delay = baseDelay * 2^(attempt-1)
        const delay = baseDelay * Math.pow(2, attempt - 1);
        logger.warn(
          `第 ${attempt}/${maxRetries} 次尝试失败，${delay}ms 后重试。错误: ${error.message}`
        );
        await sleep(delay);
      } else {
        // 最后一次尝试也失败了
        logger.error(
          `所有 ${maxRetries} 次重试均失败。最后错误: ${error.message}`
        );
      }
    }
  }

  throw lastError;
}

/**
 * 延时工具函数
 * @param {number} ms - 延迟毫秒数
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default retryWithBackoff;
