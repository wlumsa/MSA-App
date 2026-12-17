/// <reference types="jest" />

const supabaseUrl = "https://msa.example.test";

beforeEach(() => {
  jest.resetModules();
  jest.replaceProperty(process, "env", {
    ...process.env,
    EXPO_PUBLIC_SUPABASE_URL: supabaseUrl,
    EXPO_PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
    EXPO_PUBLIC_S3_BUCKET: "test-bucket",
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

test("fetches published events in creation order", async () => {
  const events = [{ id: 1, status: "published" }];
  const fetch = jest.spyOn(globalThis, "fetch");
  fetch.mockResolvedValueOnce(Response.json(events));
  const { fetchEvents } = jest.requireActual<typeof import("../Utils/api")>("../Utils/api");

  await expect(fetchEvents()).resolves.toEqual(events);

  const [request, init] = fetch.mock.calls[0];
  const url = new URL(String(request));
  expect(url.origin).toBe(supabaseUrl);
  expect(url.pathname).toBe("/rest/v1/events");
  expect(url.searchParams.get("status")).toBe("eq.published");
  expect(url.searchParams.get("order")).toBe("created_at.desc");
  expect(new Headers(init?.headers).get("apikey")).toBe("test-anon-key");
});

test("resolves media records to public storage URLs", async () => {
  jest.spyOn(globalThis, "fetch").mockResolvedValueOnce(
    Response.json({ filename: "event poster.png" }),
  );
  const { getImageByID } = jest.requireActual<typeof import("../Utils/api")>("../Utils/api");

  await expect(getImageByID("1")).resolves.toBe(
    `${supabaseUrl}/storage/v1/object/public/test-bucket/media/event%20poster.png`,
  );
});
