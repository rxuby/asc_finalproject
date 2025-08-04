// IntentManagement.jsx
import { useEffect, useState } from "react";
import axios from "axios";

const IntentManagement = () => {
  const [intents, setIntents] = useState([]);
  const [selectedIntent, setSelectedIntent] = useState(null);
  const [formValues, setFormValues] = useState({
    displayName: "",
    trainingPhrases: "",
    responses: "",
  });

  useEffect(() => {
    fetchIntents();
  }, []);

  const fetchIntents = async () => {
    try {
      const response = await axios.get("http://localhost:5002/api/intents");
      setIntents(response.data);
    } catch (error) {
      console.error("Error fetching intents:", error.message);
    }
  };

  const handleSelectIntent = (intent) => {
    setSelectedIntent(intent);
    setFormValues({
      displayName: intent.displayName,
      trainingPhrases: intent.trainingPhrases
        .map((phrase) => phrase.parts.map((part) => part.text).join(""))
        .join("\n"),
      responses: intent.messages
        .map((message) => message.text.text.join("\n"))
        .join("\n"),
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormValues({
      ...formValues,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post(
        `http://localhost:5002/api/intents/${selectedIntent.name
          .split("/")
          .pop()}`,
        {
          displayName: formValues.displayName,
          trainingPhrases: formValues.trainingPhrases.split("\n"),
          responses: formValues.responses.split("\n"),
        }
      );
      fetchIntents();
    } catch (error) {
      console.error("Error updating intent:", error.message);
    }
  };

  return (
    <div>
      <h1>Intent Management</h1>
      <div>
        <h2>Intents List</h2>
        <ul>
          {intents.map((intent) => (
            <li key={intent.name} onClick={() => handleSelectIntent(intent)}>
              {intent.displayName}
            </li>
          ))}
        </ul>
      </div>
      {selectedIntent && (
        <div>
          <h2>Edit Intent</h2>
          <form onSubmit={handleSubmit}>
            <div>
              <label>Display Name</label>
              <input
                type="text"
                name="displayName"
                value={formValues.displayName}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <label>Training Phrases</label>
              <textarea
                name="trainingPhrases"
                value={formValues.trainingPhrases}
                onChange={handleInputChange}
              />
            </div>
            <div>
              <label>Responses</label>
              <textarea
                name="responses"
                value={formValues.responses}
                onChange={handleInputChange}
              />
            </div>
            <button type="submit">Update Intent</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default IntentManagement;
