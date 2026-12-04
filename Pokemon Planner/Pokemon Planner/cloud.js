// Supabase login + one-row-per-user save sync, plain fetch (no library needed).
// The publishable key is safe in public code because row-level security protects the data.
const SB = {
  url: "https://pxlaffnkafusptikxqdz.supabase.co",
  key: "sb_publishable_so_LCwiPIPgqr8b1_OjOsw_3m7Byz6E",
};

const cloud = (function () {
  let ses = null;
  try { ses = JSON.parse(localStorage.getItem("pq_session")); } catch (e) {}

  function keep(r) {
    ses = { access: r.access_token, refresh: r.refresh_token, exp: Date.now() + r.expires_in * 1000, uid: r.user.id, email: r.user.email };
    try { localStorage.setItem("pq_session", JSON.stringify(ses)); } catch (e) {}
  }

  async function auth(grant, body) {
    const r = await fetch(SB.url + "/auth/v1/token?grant_type=" + grant, {
      method: "POST",
      headers: { apikey: SB.key, "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error_description || j.msg || "Login failed");
    keep(j);
  }

  async function req(path, method, body, extra) {
    if (!ses) throw new Error("Not logged in");
    if (Date.now() > ses.exp - 60000) await auth("refresh_token", { refresh_token: ses.refresh });
    const r = await fetch(SB.url + "/rest/v1/" + path, {
      method: method,
      headers: Object.assign({ apikey: SB.key, Authorization: "Bearer " + ses.access, "Content-Type": "application/json" }, extra),
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!r.ok) throw new Error("Cloud error " + r.status);
    return r.json().catch(function () { return null; });
  }

  return {
    get user() { return ses; },
    login: function (email, pw) { return auth("password", { email: email, password: pw }); },
    logout: function () { ses = null; try { localStorage.removeItem("pq_session"); } catch (e) {} },
    pull: function () {
      return req("saves?select=state&user_id=eq." + ses.uid, "GET").then(function (rows) { return rows && rows[0] ? rows[0].state : null; });
    },
    push: function (state) {
      return req("saves?on_conflict=user_id", "POST", { user_id: ses.uid, state: state, updated_at: new Date().toISOString() },
        { Prefer: "resolution=merge-duplicates,return=minimal" });
    },
  };
})();
