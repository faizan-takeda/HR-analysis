// Demo provider. Calls no model and costs nothing. Each task supplies its own demo answer built from the prepared content.
export function createMock() {
  return {
    name: 'mock',
    async complete({ mock, model }) {
      if (typeof mock !== 'function') throw new Error('This task has no demo answer.');
      return { json: await mock(), text: '', searchCalls: 0, sources: [], usage: { input: 0, output: 0 }, model: model || 'demo' };
    }
  };
}
