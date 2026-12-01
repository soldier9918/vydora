import { describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const path = process.env.LOVABLE_TEST_SESSION_FILE;
const enabled = process.env.LOVABLE_TEST_SELECTED_SECURITY === "true" && !!path;
describe.skipIf(!enabled)("selected security rules against the live database", () => {
  const connect = async () => {
    if (!path) throw new Error("Disposable security session required");
    const token = JSON.parse(readFileSync(path, "utf8")).session?.access_token;
    const client = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY, {
      global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: { user }, error } = await client.auth.getUser(token);
    expect(error).toBeNull();
    if (!user?.email?.startsWith("agent-test+")) throw new Error("Only disposable agent accounts may run this test");
    return { client, user };
  };
  it("exhausted Free accounts can read but cannot insert, edit or delete character projects", async () => {
    const { client, user } = await connect();
    const mode = async (value: string) => expect((await client.rpc("admin_set_test_mode", { _mode: value })).error).toBeNull();
    await mode("creator");
    const { data: project, error } = await client.from("character_projects").insert({ user_id: user.id, title: "Security test" }).select("id").single();
    expect(error).toBeNull();
    if (!project) throw new Error("Missing disposable character project");
    try {
      await mode("free");
      expect((await client.rpc("can_mutate_project", { _user_id: user.id })).data).toBe(false);
      expect((await client.from("character_projects").insert({ user_id: user.id, title: "Must be denied" })).error).not.toBeNull();
      const edit = await client.from("character_projects").update({ title: "Must not change" }).eq("id", project.id).select("id");
      expect(edit.data).toEqual([]);
      const remove = await client.from("character_projects").delete().eq("id", project.id).select("id");
      expect(remove.data).toEqual([]);
      expect((await client.from("character_projects").select("title").eq("id", project.id).single()).data?.title).toBe("Security test");
    } finally {
      await mode("creator");
      expect((await client.from("character_projects").delete().eq("id", project.id)).error).toBeNull();
      await mode("admin");
    }
  }, 30000);
  it("Creator allows 22 scenes but rejects a twenty-third, including simultaneous requests and moves", async () => {
    const { client, user } = await connect();
    expect((await client.rpc("admin_set_test_mode", { _mode: "creator" })).error).toBeNull();
    const ids: string[] = [];
    try {
      for (const title of ["Security scene cap", "Security move source"]) {
        const { data, error } = await client.from("videos").insert({ user_id: user.id, title, topic: title, style: "Cinematic", voice: "Kore", target_seconds: 60 }).select("id").single();
        expect(error).toBeNull();
        if (!data) throw new Error("Missing disposable video");
        ids.push(data.id);
      }
      const scene = (videoId: string, position: number) => ({ user_id: user.id, video_id: videoId, position, heading: "Security test", narration: "", visual_prompt: "Security test" });
      expect((await client.from("video_scenes").insert(Array.from({ length: 21 }, (_, i) => scene(ids[0], i)))).error).toBeNull();
      const concurrent = await Promise.all([client.from("video_scenes").insert(scene(ids[0], 21)), client.from("video_scenes").insert(scene(ids[0], 21))]);
      expect(concurrent.filter((r) => !r.error)).toHaveLength(1);
      expect(concurrent.filter((r) => r.error?.code === "23514")).toHaveLength(1);
      expect((await client.from("video_scenes").select("id", { count: "exact" }).eq("video_id", ids[0])).count).toBe(22);
      expect((await client.from("video_scenes").insert(scene(ids[0], 22))).error?.code).toBe("23514");
      const { data: moved, error } = await client.from("video_scenes").insert(scene(ids[1], 0)).select("id").single();
      expect(error).toBeNull();
      if (!moved) throw new Error("Missing source scene");
      expect((await client.from("video_scenes").update({ video_id: ids[0] }).eq("id", moved.id)).error?.code).toBe("23514");
    } finally {
      for (const id of ids) expect((await client.from("videos").delete().eq("id", id)).error).toBeNull();
      expect((await client.rpc("admin_set_test_mode", { _mode: "admin" })).error).toBeNull();
    }
  }, 30000);
  it("password-only administrators cannot obtain customer reports", async () => {
    const { client, user } = await connect();
    const calls = [
      () => client.rpc("admin_users"), () => client.rpc("admin_overview"),
      () => client.rpc("admin_user_detail", { _user: user.id }), () => client.rpc("admin_ledger", { _limit: 1 }),
      () => client.rpc("admin_videos", { _limit: 1 }), () => client.rpc("admin_credit_sources"),
      () => client.rpc("admin_hidden_list"), () => client.rpc("admin_feedback"),
      () => client.rpc("admin_autopilot_queue"), () => client.rpc("admin_failed_exports", { _limit: 1 }),
      () => client.rpc("admin_community"), () => client.rpc("admin_usage_costs", { _days: 1 }),
    ];
    for (const call of calls) {
      const { data, error } = await call();
      expect(data).toBeNull(); expect(error?.code).toBe("42501");
    }
  }, 30000);
});