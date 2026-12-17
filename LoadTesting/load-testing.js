
import http from "k6/http";
import { check, sleep } from "k6";
const BASE_URL = `https://campus-collab-backend-gtph.onrender.com/api`;
const TOKEN = `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoic2luZ3VuYXZlZW4yMDA2QGdtYWlsLmNvbSIsInVzZXJuYW1lIjoiTmF2ZWVuIHRlamEgc2luZ3UiLCJpYXQiOjE3OTc0MzQzNTYsImV4cCI6MTc5NzQzNzk1Nn0.VBZYhSBpScjOF17anLGuiZKdrEQT-zB_XgaP2S_rqPE`;

export const options = {
  vus: 50,
  duration: "15s",
};

export default function () {
  const params = {
    headers: {
      Authorization: `Bearer ${TOKEN}`,
    },
  };

  const responses = http.batch([
    ["GET", `${BASE_URL}/api/profile/me`, null, params],
    ["GET", `${BASE_URL}/api/projects/my-projects`, null, params],
    [
      "GET",
      `${BASE_URL}/api/project-applications/my-applications`,
      null,
      params,
    ],
  ]);

  check(responses[0], {
    "Profile API returns 200": (r) => r.status === 200,
  });

  check(responses[1], {
    "Projects API returns 200": (r) => r.status === 200,
  });

  check(responses[2], {
    "Applications API returns 200": (r) => r.status === 200,
  });

  sleep(2);
}
