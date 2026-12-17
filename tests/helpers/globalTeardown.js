module.exports = async function globalTeardown() {
  const pid = Number(process.env.__TEST_SERVER_PID);
  if (pid && !Number.isNaN(pid)) {
    try {
      process.kill(pid);
    } catch (_) {
      // already exited
    }
  }
};
