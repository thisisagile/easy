import '@thisisagile/easy-test';
import { Audit, audit, ctx, DateTime, ifDefined, Json } from '../../src';
import { mock } from '@thisisagile/easy-test';

describe('Audit', () => {
  const by = { id: '42', user: 'john.dear@dmark.com' };
  const when = '2021-05-03T10:31:24.000Z';

  afterEach(() => jest.restoreAllMocks());

  test('construct', () => {
    const a = new Audit({ by, when });
    expect(a).toBeValid();
    expect(a.by.id).toBe(by.id);
    expect(a.by.user).toBe(by.user);
    expect(a.when.toString()).toBe(when);
  });

  test('construct from empty', () => {
    mock.property(DateTime, 'now', new DateTime(when));

    const a = new Audit();
    expect(a).toBeValid();
    expect(a.by.id).toBe(0);
    expect(a.by.user).toBe('easy');
    expect(a.when.toString()).toBe(when);
  });

  test('construct from empty object defaults to easy', () => {
    const a = new Audit({});
    expect(a).not.toBeValid();
  });

  test.each([[{ by: { id: '42' } }], [{ by: { user: 'email' } }], [{ by: {} }], [{ by: undefined }]])(
    'construct from invalid request identity by %j defaults to easy',
    by => {
      mock.property(ctx.request, 'identity', by as any);
      const a = new Audit();
      expect(a).toBeValid();
      expect(a.by.id).toBe(0);
      expect(a.by.user).toBe('easy');
    }
  );

  test('construct from valid request identity', () => {
    mock.property(ctx.request, 'identity', { ...by });

    const a = new Audit();
    expect(a).toBeValid();
    expect(a.by).toEqual(by);
    expect(a.when).toBeInstanceOf(DateTime);
  });

  test('audit from a json property', () => {
    const j: Json = { created: { by, when } };
    const a = audit(j.created);
    expect(a).toBeInstanceOf(Audit);
    expect(a.by).toEqual(by);
    expect(a.when.toString()).toBe(when);
  });

  test('audit from empty is now', () => {
    mock.property(DateTime, 'now', new DateTime(when));

    const a = audit();
    expect(a).toBeValid();
    expect(a.by).toEqual({ id: 0, user: 'easy' });
    expect(a.when.toString()).toBe(when);
  });

  test('audit in ifDefined', () => {
    const j: Json = { archived: { by, when } };
    expect(ifDefined(j.archived, audit)).toBeInstanceOf(Audit);
    expect(ifDefined(j.rolledBack, audit)).toBeUndefined();
  });
});
