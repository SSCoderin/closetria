/* Upload rules, shared by the browser and the server. */
export const photoTypes = ["image/jpeg", "image/png", "image/webp"];
export const maxPhotoBytes = 10 * 1024 * 1024;
export const maxPhotosPerPerson = 200;

export const photoUrl = (id: string) => `/api/photos/${id}`;
