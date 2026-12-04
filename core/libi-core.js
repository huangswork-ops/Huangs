/* Libi Core — the coordinating layer for Libi's assistant abilities.
   It knows nothing about three.js or the page: the app registers *context providers* (what is true right now) and *tools* (what the
   assistant can do), and Libi Core takes care of the rules every tool shares:
     · every fact says where it comes from: 'file' (read from the model / library — confirmed), 'measured' (computed from the geometry),
       'you' (something the user said or set) or 'guess' (an estimate, always with a confidence) — the UI never shows a guess as a fact;
     · tools say what they do: 'read' (looks only), 'edit' (changes something and can be undone) or 'permanent' (cannot be undone);
       edits and permanent actions describe their changes first and run only after the user confirms;
     · every edit that ran leaves an undo step in one shared history;
     · tools that need the internet are switched off while offline; everything else works offline;
     · an optional external AI can be plugged in later through one slot, kept apart from the rest of the app.
   New abilities are added with core.register({...}) — the assistant does not need to change. */

export const SOURCES = { file: 'From the file', measured: 'Measured', you: 'From you', guess: 'Guess' };
export const fact = (label, value, src, extra = {}) => ({ label, value, src, ...extra });   // extra: { conf: 0..1, note }

export function createCore({ destination }) {
  const providers = new Map(), tools = new Map(), history = [], listeners = new Set();
  let external = null, busy = false;
  const emit = what => listeners.forEach(f => { try { f(what); } catch (e) { console.error('[Libi Core]', e); } });

  const core = {
    /* ---- context ---- */
    provide(name, fn) { providers.set(name, fn); return core; },
    /** one snapshot of everything Libi knows right now; a provider that fails is reported, not fatal */
    context() {
      const ctx = { destination: destination(), online: typeof navigator === 'undefined' || navigator.onLine !== false, errors: [] };
      for (const [name, fn] of providers) { try { ctx[name] = fn(ctx); } catch (e) { ctx[name] = null; ctx.errors.push(name + ': ' + (e && e.message || e)); } }
      return ctx;
    },

    /* ---- tools ---- */
    /** tool = { id, title, where: ['lib'|'viewer'|'uni'], kind: 'read'|'edit'|'permanent', online?, summary, available?(ctx) -> true | 'why not',
     *          run(ctx, args) -> result (read tools)  ·  plan(ctx, args) -> { text, changes: [] }  +  apply(ctx, args, plan) -> { result?, undo?: async fn, undoLabel? } (edit / permanent) } */
    register(tool) {
      if (!tool || !tool.id || !tool.title) throw new Error('A Libi Core tool needs an id and a title');
      if (!['read', 'edit', 'permanent'].includes(tool.kind)) throw new Error(`Tool ${tool.id}: kind must be read, edit or permanent`);
      if (tool.kind !== 'read' && (!tool.plan || !tool.apply)) throw new Error(`Tool ${tool.id}: edits need plan() and apply()`);
      if (tool.kind === 'read' && !tool.run) throw new Error(`Tool ${tool.id}: read tools need run()`);
      tools.set(tool.id, Object.assign({ where: ['viewer'], group: 'General' }, tool)); emit('tools'); return core;
    },
    unregister(id) { tools.delete(id); emit('tools'); },
    /** the tools for this destination, each with { ok, why } */
    tools(ctx = core.context()) {
      return [...tools.values()].filter(t => t.where.includes(ctx.destination)).map(t => {
        let ok = true, why = '';
        if (t.online && !ctx.online) { ok = false; why = 'Needs the internet — you are offline.'; }
        else if (t.available) { const a = (() => { try { return t.available(ctx); } catch (e) { return 'Not available: ' + e.message; } })(); if (a !== true) { ok = false; why = a || 'Not available here.'; } }
        return { tool: t, ok, why };
      });
    },
    get(id) { return tools.get(id); },

    /* ---- running ---- */
    /** read tools: run and return their result */
    async run(id, args) {
      const t = tools.get(id); if (!t) throw new Error('No such tool: ' + id);
      const ctx = core.context(), av = core.tools(ctx).find(x => x.tool === t); if (!av || !av.ok) throw new Error(av ? av.why : 'Not available here.');
      if (t.kind !== 'read') throw new Error('Use plan() and confirm() for edits');
      return t.run(ctx, args);
    },
    /** edits: describe what would change (nothing changes yet) */
    async plan(id, args) {
      const t = tools.get(id); if (!t) throw new Error('No such tool: ' + id);
      const ctx = core.context(), av = core.tools(ctx).find(x => x.tool === t); if (!av || !av.ok) throw new Error(av ? av.why : 'Not available here.');
      const p = await t.plan(ctx, args); return Object.assign({ tool: id, kind: t.kind, args, text: '', changes: [] }, p);
    },
    /** edits: run a plan the user confirmed; edits leave an undo step */
    async confirm(plan) {
      const t = tools.get(plan.tool); if (!t) throw new Error('No such tool: ' + plan.tool);
      if (plan.empty) return null;
      if (busy) throw new Error('Libi is still finishing the last change.');
      busy = true;
      try {
        const r = (await t.apply(core.context(), plan.args, plan)) || {};
        if (t.kind === 'edit') { if (!r.undo) throw new Error(`Tool ${t.id} made an edit without an undo`); history.push({ id: Math.random().toString(36).slice(2), tool: t.id, title: r.undoLabel || t.title, at: Date.now(), undo: r.undo }); if (history.length > 30) history.shift(); }
        emit('history'); return r.result;
      } finally { busy = false; }
    },
    history: () => history.slice().reverse().map(h => ({ id: h.id, tool: h.tool, title: h.title, at: h.at })),
    async undo(hid) {
      const i = hid ? history.findIndex(h => h.id === hid) : history.length - 1; if (i < 0) return false;
      if (i !== history.length - 1) throw new Error('Undo the newer changes first — they build on this one.');
      if (busy) throw new Error('Libi is still finishing the last change.');
      busy = true; const h = history[i];
      try { await h.undo(); history.splice(i, 1); emit('history'); return h.title; } finally { busy = false; }
    },
    /** history entries can belong to one model; when that model closes they no longer apply */
    dropHistory(pred) { for (let i = history.length - 1; i >= 0; i--) if (pred(history[i])) history.splice(i, 1); emit('history'); },
    tag(hid, extra) { const h = history.find(x => x.id === hid); if (h) Object.assign(h, extra); },
    lastHistory: () => history[history.length - 1] || null,

    /* ---- optional external AI (none is connected in this version) ---- */
    setExternal(adapter) { external = adapter && typeof adapter.ask === 'function' ? adapter : null; emit('external'); },
    external: () => external,

    on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    changed(what = 'context') { emit(what); }
  };
  return core;
}
