import etALSearch from "../../../oa_middleware/etal/etalSearch";

function debounceAsync(fn, delay = 1000) {
  let timeout;
  return async (...args) =>
    new Promise((resolve, reject) => {
      clearTimeout(timeout);
      timeout = setTimeout(async () => {
        try {
          resolve(await fn(...args));
        } catch (error) {
          reject(error);
        }
      }, delay);
    });
}

function describeLoadError(error) {
  if (error.message === etALSearch.TOO_MANY_CITATIONS_MESSAGE) {
    return error.message;
  }
  if (error.status === 429) {
    return "OpenAlex is limiting requests from your network. Please try again later.";
  }
  return "Something went wrong while contacting OpenAlex. Please try again.";
}

export default {
  describeLoadError,
  debounceAsync,
};
