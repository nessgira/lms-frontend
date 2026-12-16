import { codelabRoute, CourseProgress, nextCodelabOf } from './progress.model';

describe('nextCodelabOf', () => {
  const progress = (statuses: string[][]): CourseProgress => ({
    done: 0,
    total: 0,
    modules: [
      {
        moduleId: 'm1',
        done: 0,
        total: 0,
        submodules: statuses.map((codelabs, i) => ({
          submoduleId: `s${i + 1}`,
          done: 0,
          total: 0,
          codelabs: codelabs.map((status, j) => ({
            codelabId: `c${i + 1}${j + 1}`,
            status:
              status as CourseProgress['modules'][0]['submodules'][0]['codelabs'][0]['status'],
          })),
        })),
      },
    ],
  });

  it('gives the first codelab in course order that is not done', () => {
    expect(
      nextCodelabOf(
        progress([
          ['DONE', 'DONE'],
          ['DONE', 'STUCK', 'NOT_STARTED'],
        ]),
      ),
    ).toEqual({
      moduleId: 'm1',
      submoduleId: 's2',
      codelabId: 'c22',
    });
  });

  it('gives null when everything is done or the course is empty', () => {
    expect(nextCodelabOf(progress([['DONE'], ['DONE']]))).toBeNull();
    expect(nextCodelabOf({ done: 0, total: 0, modules: [] })).toBeNull();
  });

  it('builds the route of the codelab inside its course', () => {
    expect(codelabRoute('k1', { moduleId: 'm', submoduleId: 's', codelabId: 'c' }).join('/')).toBe(
      '/courses/k1/modules/m/sub-modules/s/codelabs/c',
    );
  });
});
