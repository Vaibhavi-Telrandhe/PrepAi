import axios from "axios";

const uploadImage = async (formData) => {
  try {
    const response = await axios.post("http://localhost:8000/api/auth/upload-image", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
  } catch (error) {
    console.error("Error uploading the image:", error);
    throw error;
  }
};

export default uploadImage;





