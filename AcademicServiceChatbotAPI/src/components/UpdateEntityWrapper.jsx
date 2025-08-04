// src/components/UpdateEntityWrapper.jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import UpdateEntityForm from "./UpdateEntityForm";
import axios from "axios";

const fetchEntityById = async (id) => {
  try {
    const response = await axios.get(
      `http://localhost:5002/api/entity-types/dialogflow/${id}`
    );
    return response.data;
  } catch (error) {
    console.error("Error fetching entity:", error);
    return null;
  }
};

const UpdateEntityWrapper = () => {
  const { id } = useParams();
  const [entity, setEntity] = useState(null);

  useEffect(() => {
    const fetchEntity = async () => {
      const data = await fetchEntityById(id);
      setEntity(data);
    };

    fetchEntity();
  }, [id]);

  const handleClose = () => {
    console.log("Close UpdateEntityForm");
  };

  if (!entity) {
    return <div>Loading...</div>;
  }

  return <UpdateEntityForm entity={entity} onClose={handleClose} />;
};

export default UpdateEntityWrapper;
