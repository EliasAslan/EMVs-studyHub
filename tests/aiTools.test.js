import { describe, expect, it, vi } from 'vitest';
import {
  AI_TOOLS,
  agentSystemPrompt,
  needsConfirmation,
  planWrite,
  runReadTool,
} from '../src/lib/data/aiTools.js';
import { runAgent } from '../src/lib/services/ai/agent.js';

const NOW = new Date('2026-12-04T10:00:00'); // Friday

function sampleState() {
  return {
    programs: [{ id: 'p1', name: 'EMVs', code: 'EMVs' }],
    modules: [
      { id: 'm1', programId: 'p1', code: 'MATH', title: 'Mathematik' },
      { id: 'm2', programId: 'p1', code: 'M326', title: 'Objektorientiert entwerfen' },
    ],
    topics: [],
    notes: [{ id: 'n1', title: 'Ableitungen', body: 'Kettenregel …', moduleId: 'm1', type: 'note', updatedAt: 1 }],
    homework: [
      { id: 'h1', title: 'Serie 4', dueDate: '2026-12-03', done: false, moduleId: 'm1' },
      { id: 'h2', title: 'UML Diagramm', dueDate: '2026-12-07', done: false, moduleId: 'm2' },
      { id: 'h3', title: 'Alt', dueDate: '2026-11-01', done: true, moduleId: 'm2' },
    ],
    exams: [{ id: 'e1', title: 'LB1', date: '2026-12-10', moduleId: 'm2', notes: '' }],
    links: [],
    lessons: [{ id: 'l1', dayOfWeek: 1, start: '08:00', end: '09:30', moduleId: 'm1' }],
    sessions: [],
    checklistItems: [{ id: 'studied', text: 'studiert heute', kind: 'studied' }],
    settings: { currentProgramId: 'p1', freeDays: [{ id: 'f1', from: '2026-12-24', to: '2027-01-04', label: 'Weihnachten' }] },
  };
}

describe('tool catalogue', () => {
  it('offers generic read and write tools with JSON schemas', () => {
    expect(AI_TOOLS.map((t) => t.name)).toEqual([
      'get_overview',
      'list_items',
      'get_item',
      'search',
      'get_agenda',
      'create_item',
      'update_item',
      'delete_item',
    ]);
    for (const tool of AI_TOOLS) expect(tool.parameters.type).toBe('object');
  });

  it('spells out dates so relative days need no maths', () => {
    const prompt = agentSystemPrompt(NOW);
    expect(prompt).toContain('Freitag, 2026-12-04');
    expect(prompt).toContain('Freitag 2026-12-11');
  });
});

describe('reading', () => {
  it('gives an overview with module ids and deadlines', () => {
    const o = runReadTool(sampleState(), 'get_overview', {}, NOW);
    expect(o.today).toBe('2026-12-04');
    expect(o.modules.map((m) => m.id)).toEqual(['m1', 'm2']);
    expect(o.counts.openHomework).toBe(2);
    expect(o.nextDeadlines[0]).toMatchObject({ id: 'h1', kind: 'homework' });
  });

  it('lists open homework sorted by due date and filters by date', () => {
    const r = runReadTool(sampleState(), 'list_items', { type: 'homework', status: 'open' }, NOW);
    expect(r.items.map((h) => h.id)).toEqual(['h1', 'h2']);
    const later = runReadTool(sampleState(), 'list_items', { type: 'homework', from: '2026-12-05' }, NOW);
    expect(later.items.map((h) => h.id)).toEqual(['h2']);
  });

  it('returns a full note on get_item and an error for unknown ids', () => {
    expect(runReadTool(sampleState(), 'get_item', { type: 'note', id: 'n1' }, NOW).body).toBe('Kettenregel …');
    expect(runReadTool(sampleState(), 'get_item', { type: 'note', id: 'zz' }, NOW).error).toMatch(/Kein Eintrag/);
  });

  it('builds an agenda with lessons, free days and overdue homework', () => {
    const a = runReadTool(sampleState(), 'get_agenda', { from: '2026-12-07', to: '2026-12-10' }, NOW);
    expect(a.days[0]).toMatchObject({ date: '2026-12-07', weekday: 'Montag' });
    expect(a.days[0].lessons).toHaveLength(1);
    expect(a.days[0].homeworkDue[0].id).toBe('h2');
    expect(a.days[3].exams[0].id).toBe('e1');
    expect(a.overdueHomework.map((h) => h.id)).toEqual(['h1']);
    const xmas = runReadTool(sampleState(), 'get_agenda', { from: '2026-12-28', to: '2026-12-28' }, NOW);
    expect(xmas.days[0]).toMatchObject({ free: 'Weihnachten' });
  });
});

describe('planning writes', () => {
  it('creates an exam, resolving the module by its code', () => {
    const plan = planWrite(sampleState(), 'create_item', {
      type: 'exam',
      fields: { title: 'Mathematik-Prüfung', date: '2026-12-11', moduleId: 'MATH' },
    });
    expect(plan.action).toMatchObject({ op: 'create', type: 'exam', fields: { moduleId: 'm1', date: '2026-12-11' }, significant: false });
    expect(plan.action.lines.join(' ')).toMatch(/Mathematik/);
  });

  it('rejects bad input with a message the model can act on', () => {
    const s = sampleState();
    expect(planWrite(s, 'create_item', { type: 'exam', fields: { title: 'x' } }).error).toMatch(/Pflichtfeld date/);
    expect(planWrite(s, 'create_item', { type: 'exam', fields: { title: 'x', date: 'Freitag' } }).error).toMatch(/YYYY-MM-DD/);
    expect(planWrite(s, 'create_item', { type: 'exam', fields: { title: 'x', date: '2026-12-11', colour: 'red' } }).error).toMatch(/Unbekannte Felder/);
    expect(planWrite(s, 'create_item', { type: 'homework', fields: { title: 'x', moduleId: 'Physik' } }).error).toMatch(/gibt es nicht/);
    expect(planWrite(s, 'update_item', { type: 'homework', id: 'nope', fields: { done: true } }).error).toMatch(/Kein Eintrag/);
    expect(planWrite(s, 'update_item', { type: 'topic', id: 'x', fields: {} }).error).toMatch(/kann nicht geändert/);
    expect(planWrite(s, 'update_item', { type: 'homework', id: 'h1', fields: { dueDate: '2026-12-03' } }).error).toMatch(/schon gesetzt/);
  });

  it('describes moves and marks deletes and note rewrites as significant', () => {
    const s = sampleState();
    const move = planWrite(s, 'update_item', { type: 'homework', id: 'h1', fields: { dueDate: '2026-12-10' } }).action;
    expect(move.significant).toBe(false);
    expect(move.lines[0]).toMatch(/Fällig: .* → /);
    const rewrite = planWrite(s, 'update_item', { type: 'note', id: 'n1', fields: { body: 'neu' } }).action;
    expect(rewrite.significant).toBe(true);
    const del = planWrite(s, 'delete_item', { type: 'module', id: 'm2' }).action;
    expect(del).toMatchObject({ op: 'delete', significant: true });
    expect(del.warning).toMatch(/3 Einträge/);
  });

  it('asks before deletes, note rewrites, big batches or when the user wants every change confirmed', () => {
    const small = { significant: false };
    expect(needsConfirmation([small])).toBe(false);
    expect(needsConfirmation([small, small, small, small])).toBe(true);
    expect(needsConfirmation([{ significant: true }])).toBe(true);
    expect(needsConfirmation([small], { confirmAll: true })).toBe(true);
  });
});

describe('agent loop', () => {
  function scripted(replies) {
    const chat = vi.fn(async () => replies.shift() || { content: 'fertig', toolCalls: [] });
    return chat;
  }

  it('reads, then applies a small change without asking and reports back', async () => {
    const state = sampleState();
    const chat = scripted([
      { content: '', toolCalls: [{ id: 'a', name: 'get_overview', args: {} }] },
      {
        content: '',
        toolCalls: [{ id: 'b', name: 'create_item', args: { type: 'exam', fields: { title: 'Mathe', date: '2026-12-11', moduleId: 'm1' } } }],
      },
      { content: 'Prüfung eingetragen.', toolCalls: [] },
    ]);
    const execute = vi.fn((actions) => actions.map((action) => ({ action, ok: true, id: 'new1', item: { id: 'new1' } })));
    const confirm = vi.fn();
    const events = [];
    const result = await runAgent({ chat, messages: [{ role: 'user', content: 'x' }], getState: () => state, execute, confirm, onEvent: (e) => events.push(e.type), now: () => NOW });
    expect(result.text).toBe('Prüfung eingetragen.');
    expect(result.changed).toBe(true);
    expect(confirm).not.toHaveBeenCalled();
    expect(execute).toHaveBeenCalledTimes(1);
    expect(events).toEqual(['read', 'applied']);
    // The tool results went back to the model in call order.
    const third = chat.mock.calls[2][0];
    expect(third.filter((m) => m.role === 'tool').map((m) => m.toolCallId)).toEqual(['a', 'b']);
    expect(JSON.parse(third.at(-1).content)).toMatchObject({ ok: true, id: 'new1' });
  });

  it('asks before a delete and tells the model when the user declines', async () => {
    const chat = scripted([
      { content: '', toolCalls: [{ id: 'd', name: 'delete_item', args: { type: 'exam', id: 'e1' } }] },
      { content: 'Okay, nichts gelöscht.', toolCalls: [] },
    ]);
    const execute = vi.fn();
    const confirm = vi.fn(async () => false);
    const result = await runAgent({ chat, messages: [], getState: sampleState, execute, confirm, now: () => NOW });
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(execute).not.toHaveBeenCalled();
    expect(result.changed).toBe(false);
    expect(JSON.parse(chat.mock.calls[1][0].at(-1).content)).toMatchObject({ declined: true });
  });

  it('returns validation errors to the model so it can correct itself', async () => {
    const chat = scripted([
      { content: '', toolCalls: [{ id: 'x', name: 'create_item', args: { type: 'exam', fields: { title: 'Mathe' } } }] },
      { content: 'Welches Datum?', toolCalls: [] },
    ]);
    const execute = vi.fn();
    const result = await runAgent({ chat, messages: [], getState: sampleState, execute, confirm: vi.fn(), now: () => NOW });
    expect(execute).not.toHaveBeenCalled();
    expect(JSON.parse(chat.mock.calls[1][0].at(-1).content).error).toMatch(/Pflichtfeld/);
    expect(result.text).toBe('Welches Datum?');
  });

  it('stops after the step limit and asks for a summary without tools', async () => {
    const chat = vi.fn(async (_messages, tools) =>
      tools.length ? { content: '', toolCalls: [{ id: 'r', name: 'get_overview', args: {} }] } : { content: 'Zusammenfassung', toolCalls: [] },
    );
    const result = await runAgent({ chat, messages: [], getState: sampleState, execute: vi.fn(), confirm: vi.fn(), maxSteps: 2, now: () => NOW });
    expect(result.text).toBe('Zusammenfassung');
    expect(chat).toHaveBeenCalledTimes(3);
  });

  it('passes provider errors through for the UI to handle', async () => {
    const chat = async () => {
      const error = new Error('tools');
      error.code = 'tools-unsupported';
      throw error;
    };
    await expect(runAgent({ chat, messages: [], getState: sampleState, execute: vi.fn(), confirm: vi.fn() })).rejects.toMatchObject({
      code: 'tools-unsupported',
    });
  });
});
