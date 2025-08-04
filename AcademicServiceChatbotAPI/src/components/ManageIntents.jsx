// src/components/ManageIntents.jsx
import { useState, useEffect } from "react";
import axios from "axios";

const ManageIntents = () => {
  const [intents, setIntents] = useState([]);
  const [newIntent, setNewIntent] = useState({
    displayName: "",
    trainingPhrases: [],
    responses: [],
  });
  const [selectedIntent, setSelectedIntent] = useState(null);

  useEffect(() => {
    fetchIntents();
  }, []);

  const fetchIntents = async () => {
    try {
      const response = await axios.get("http://localhost:5002/api/intents");
      setIntents(response.data);
    } catch (error) {
      console.error("Error fetching intents:", error);
    }
  };

  const handleCreateIntent = async () => {
    try {
      await axios.post("http://localhost:5002/api/intents", newIntent);
      fetchIntents();
      setNewIntent({ displayName: "", trainingPhrases: [], responses: [] });
    } catch (error) {
      console.error("Error creating intent:", error);
    }
  };

  const handleUpdateIntent = async () => {
    if (!selectedIntent) return;

    try {
      await axios.post(
        `http://localhost:5002/api/intents/${selectedIntent.id}`,
        newIntent
      );
      fetchIntents();
      setSelectedIntent(null);
      setNewIntent({ displayName: "", trainingPhrases: [], responses: [] });
    } catch (error) {
      console.error("Error updating intent:", error);
    }
  };

  const handleDeleteIntent = async (id) => {
    try {
      await axios.delete(`http://localhost:5002/api/intents/${id}`);
      fetchIntents();
    } catch (error) {
      console.error("Error deleting intent:", error);
    }
  };

  return (
    <div>
      <h1>Manage Intents</h1>
      <h2>Create New Intent</h2>
      <input
        type="text"
        placeholder="Display Name"
        value={newIntent.displayName}
        onChange={(e) =>
          setNewIntent({ ...newIntent, displayName: e.target.value })
        }
      />
      <textarea
        placeholder="Training Phrases (comma separated)"
        value={newIntent.trainingPhrases.join(", ")}
        onChange={(e) =>
          setNewIntent({
            ...newIntent,
            trainingPhrases: e.target.value.split(",").map((p) => p.trim()),
          })
        }
      />
      <textarea
        placeholder="Responses (comma separated)"
        value={newIntent.responses.join(", ")}
        onChange={(e) =>
          setNewIntent({
            ...newIntent,
            responses: e.target.value.split(",").map((r) => r.trim()),
          })
        }
      />
      <button onClick={handleCreateIntent}>Create Intent</button>
      {selectedIntent && (
        <button onClick={handleUpdateIntent}>Update Intent</button>
      )}
      <h2>Existing Intents</h2>
      <ul>
        {intents.map((intent) => (
          <li key={intent.id}>
            <strong>{intent.displayName}</strong>
            <button onClick={() => setSelectedIntent(intent)}>Edit</button>
            <button onClick={() => handleDeleteIntent(intent.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ManageIntents;
