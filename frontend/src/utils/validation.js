export const isEmail = (value) => /^\S+@\S+\.\S+$/.test(value.trim());
export const isPhone = (value) => /^[+\d][\d\s.-]{8,}$/.test(value.trim());
