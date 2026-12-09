import api from "../services/api";

const response = await api.post("/auth/register", {
  full_name: fullName,
  student_number: studentId,
  email,
  phone,
  department_id: Number(departmentId),
  password,
});

console.log(response.data);
