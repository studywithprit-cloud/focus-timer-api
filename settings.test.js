const test = require("node:test");
const assert = require("node:assert/strict");
const app = require("./server");

test("isolates clients and rejects invalid partial updates", async t => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await require("node:events").once(server,"listening");
  const url = "http://127.0.0.1:"+server.address().port+"/api/settings";
  const post = (body,cookie="") => fetch(url,{method:"POST",headers:{cookie,"Content-Type":"application/json"},body:JSON.stringify(body)});
  const first = await post({theme:"light",customDurations:{focus:25}});
  const cookie = first.headers.get("set-cookie").split(";")[0];
  const config = await (await fetch(url.replace("settings","config"))).json();
  assert.equal(config.wallpapers.length,4);
  assert.doesNotMatch(JSON.stringify(config), /https?:/);
  assert.deepEqual(config.tracks,[]);
  for(const bad of [{},{selectedTrackId:"remote"},{volume:2},{theme:"bad"},{customDurations:{focus:0}},{extra:true},[]])
    assert.equal((await post(bad,cookie)).status,400);
  assert.equal((await (await fetch(url)).json()).theme,"dark");
  const saved = await (await fetch(url,{headers:{cookie}})).json();
  assert.equal(saved.theme,"light");
  assert.deepEqual(saved.customDurations,{focus:25,shortBreak:5,longBreak:15});
});
