export const getErrorMessage = (error) => {
  // The server replied with an error (400, 404, 500...)
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  // The request was sent but nothing came back (server off, network down)
  if (error.request) {
    return "Cannot reach the server. Make sure the backend is running.";
  }
  return "Something went wrong. Please try again.";
};