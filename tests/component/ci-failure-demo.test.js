describe('CONTROLLED FAILURE FOR CI EVIDENCE', () => {
  test('deliberate failing assertion to demonstrate CI stops on required stage failure', () => {
    expect('CONTROLLED FAILURE FOR CI EVIDENCE').toBe('PASS');
  });
});
