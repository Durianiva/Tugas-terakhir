import axios from "axios";
import seed from "../../data/courses";

const KEY = "videobelajar_courses";
const baseURL = import.meta.env.VITE_API_BASE_URL;
const isReal = !!baseURL; 

async function mockAdapter(config) {
  let rows = JSON.parse(localStorage.getItem(KEY) || "null") || seed;
  const id = config.url.split("/")[2];
  const body = typeof config.data === "string" ? JSON.parse(config.data) : config.data;
  let data;
  const index = rows.findIndex(row => String(row.id) === id);
  if (config.method === "get") data = rows;
  else if (config.method === "post") {
    data = { ...body, id: Math.max(0, ...rows.map(row => Number(row.id))) + 1 };
    rows = [...rows, data];
  } else {
    if (index < 0) throw new Error("Kelas tidak ditemukan.");
    if (config.method === "patch") {
      data = { ...rows[index], ...body, id: rows[index].id };
      rows = rows.map((row, i) => i === index ? data : row);
    } else if (config.method === "delete") {
      data = rows[index]; rows = rows.filter((_, i) => i !== index);
    } else throw new Error("Metode API tidak didukung.");
  }
  if (config.method !== "get") localStorage.setItem(KEY, JSON.stringify(rows));
  return { data, status: 200, statusText: "OK", headers: {}, config };
}

export const api = axios.create({ baseURL: baseURL || "/", timeout: 15000,
  ...(baseURL ? {} : { adapter: mockAdapter }) });


const unwrap = res => (res && res.data && res.data.data !== undefined ? res.data.data : res.data);

function fromApi(row, i) {
  const ph = seed[(i || 0) % seed.length] || {};
  return {
    id: row.id,
    category: (row.category_name || "").toLowerCase(),
    breadcrumbCategory: row.category_name || "",
    image: row.image_url || ph.image,
    avatar: row.avatar_url || ph.avatar,
    title: row.title,
    headline: row.headline || "",
    author: row.tutor_name || "",
    authorJob: ph.authorJob || "",
    rating: row.rating_average != null ? `${Number(row.rating_average)} (${row.rating_count || 0})` : "0",
    price: row.price != null ? `Rp ${Number(row.price).toLocaleString("id-ID")}` : "",
  };
}

function toApi(d) {
  const payload = { title: d.title, headline: d.headline, category_id: d.category_id || 1, tutor_id: d.tutor_id || 1 };
  if (d.price != null)
    payload.price = typeof d.price === "string" ? Number(d.price.replace(/[^0-9]/g, "")) : d.price;
  payload.slug = d.slug || (d.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return payload;
}

const PATH = isReal ? "/course" : "/courses";

export const getData = async () => {
  const rows = unwrap(await api.get(PATH));
  return isReal ? rows.map((r, i) => fromApi(r, i)) : rows;
};
export const addData = async data => {
  const res = unwrap(await api.post(PATH, isReal ? toApi(data) : data));
  return isReal ? fromApi(res, 0) : res;
};
export const editData = async (id, data) => {
  const res = unwrap(await api.patch(`${PATH}/${id}`, isReal ? toApi(data) : data));
  return isReal ? fromApi(res, 0) : res;
};
export const deleteData = async id => { await api.delete(`${PATH}/${id}`); return id; };

const savedToken = (() => { try { return localStorage.getItem("token"); } catch { return null; } })();
if (savedToken) api.defaults.headers.common.Authorization = `Bearer ${savedToken}`;

export const loginUser = async (email, password) => {
  if (!isReal) throw new Error("Login butuh backend aktif (atur VITE_API_BASE_URL di .env).");
  const res = await api.post("/login", { email, password });
  const result = res.data && res.data.data ? res.data.data : res.data;
  if (result && result.token) {
    try { localStorage.setItem("token", result.token); } catch { /* ignore */ }
    api.defaults.headers.common.Authorization = `Bearer ${result.token}`;
  }
  return result;
};

export const registerUser = async (payload) => {
  if (!isReal) throw new Error("Register butuh backend aktif (atur VITE_API_BASE_URL di .env).");
  const res = await api.post("/register", payload);
  return res.data && res.data.data ? res.data.data : res.data;
};

export const logoutUser = () => {
  try { localStorage.removeItem("token"); } catch { /* ignore */ }
  delete api.defaults.headers.common.Authorization;
};