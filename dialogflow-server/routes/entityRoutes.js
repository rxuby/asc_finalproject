const express = require('express');
const router = express.Router();
const Entity = require('../models/EntityType');
const { entityTypesClient, projectId } = require('../config/dialogflowClient');
const entityControllers = require('../controllers/entityController'); 
const { dialogflowAPI } = require('../config/dialogflowAPI');

router.post('/dialogflow', entityControllers.createEntity);
router.get('/dialogflow/:id', entityControllers.getEntityById);
router.put("/dialogflow/:id", entityControllers.updateEntity);
router.get('/', async(req, res) => {
    try {
        const entities = await Entity.find();
        res.status(200).json(entities);
    } catch (error) {
        console.error('Error fetching entities:', error.message);
        res.status(500).json({ message: 'Error fetching entities' });
    }
});

router.put('/:id', async(req, res) => {
    const { displayName, kind, entities } = req.body;


    if (!displayName || !kind || !Array.isArray(entities) || entities.length === 0 ||
        entities.some(ent => !ent.value || !ent.synonyms || ent.synonyms.length === 0)) {
        return res.status(400).json({ message: 'กรุณากรอกชื่อ entity, kind และ synonyms' });
    }
    try {
        const updatedEntity = await Entity.findByIdAndUpdate(
            req.params.id,
            { displayName, kind, entities },
            { new: true }
        );
        if (!updatedEntity) return res.status(404).send('Entity not found');
        res.json(updatedEntity);
    } catch (error) {
        console.error('Error updating entity:', error.message);
        res.status(500).json({ message: 'Error updating entity' });
    }
});

router.get('/dialogflow', async(req, res) => {
    const parent = `projects/${projectId}/agent`;
    console.log(projectId);

    try {
        const [entities] = await entityTypesClient.listEntityTypes({ parent });

        const formattedEntities = entities.map(entity => ({
            id: entity.name.split('/').pop(),
            displayName: entity.displayName,
            kind: entity.kind,
            synonyms: entity.entities?.map(e => ({
                value: e.value,
                synonyms: e.synonyms || [] 
            })) || []
        }));

        res.send(formattedEntities);
    } catch (error) {
        console.error('Error fetching entities from Dialogflow:', error.message);
        res.status(500).send(`Error fetching entities: ${error.message}`);
    }
});

// POST saveEntities
router.post('/save', async(req, res) => {
    const parent = `projects/${projectId}/agent`;

    try {
        const [entities] = await entityTypesClient.listEntityTypes({ parent });
        await Entity.deleteMany({});
        const savePromises = entities.map(async(entity) => {
            const formattedEntity = {
                // entityName: entity.displayName,
                displayName: entity.displayName,
                kind: entity.kind,
                entities: entity.entities?.map(e => ({
                    value: e.value,
                    synonyms: e.synonyms || []
                })) || [],
            };
            return await new Entity(formattedEntity).save();

        });

        await Promise.all(savePromises); 
        res.json({ message: 'Entities saved to MongoDB successfully' });
    } catch (error) {
        console.error('Error fetching entities from Dialogflow:', error);
        res.status(500).send(`Error fetching entities: ${error.message}`);
    }
});
router.post('/entity-types/dialogflow', async(req, res) => {
    try {
        const entityData = req.body; 
        const result = await dialogflowAPI.createEntity(entityData);

        res.status(200).json(result);
    } catch (error) {
        console.error("Error sending entity to Dialogflow:", error);
        res.status(500).json({ error: "Failed to create entity" });
    }
});

router.delete("/dialogflow/:id", entityControllers.deleteEntity);

module.exports = router;
