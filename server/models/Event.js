const express = require('express');
const router = express.Router();
const Event = require('../models/Event');

// Get all events
router.get('/', async (req, res) => {
    try {
        console.log('Fetching all events from MongoDB Atlas');
        const events = await Event.find().sort({ createdAt: -1 });
        console.log(`Found ${events.length} events`);
        res.json(events);
    } catch (error) {
        console.error('Error fetching events:', error);
        res.status(500).json({ message: error.message });
    }
});

// Get a specific event
router.get('/:id', async (req, res) => {
    try {
        console.log(`Fetching event with ID: ${req.params.id}`);
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        res.json(event);
    } catch (error) {
        console.error('Error fetching event:', error);
        res.status(500).json({ message: error.message });
    }
});

// Create a new event
router.post('/', async (req, res) => {
    try {
        console.log('Creating new event:', req.body.eventName);
        
        // Check if event with same name and date already exists
        const existingEvent = await Event.findOne({ 
            eventName: req.body.eventName, 
            eventDate: req.body.eventDate 
        });
        
        if (existingEvent) {
            return res.status(400).json({ 
                message: 'An event with this name and date already exists' 
            });
        }
        
        const event = new Event(req.body);
        const savedEvent = await event.save();
        
        console.log('Event saved successfully with ID:', savedEvent._id);
        res.status(201).json(savedEvent);
    } catch (error) {
        console.error('Error creating event:', error);
        res.status(400).json({ message: error.message });
    }
});

// Update an event
router.put('/:id', async (req, res) => {
    try {
        console.log(`Updating event with ID: ${req.params.id}`);
        const event = await Event.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        console.log('Event updated successfully');
        res.json(event);
    } catch (error) {
        console.error('Error updating event:', error);
        res.status(400).json({ message: error.message });
    }
});

// Delete an event
router.delete('/:id', async (req, res) => {
    try {
        console.log(`Deleting event with ID: ${req.params.id}`);
        const event = await Event.findByIdAndDelete(req.params.id);
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        console.log('Event deleted successfully');
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        console.error('Error deleting event:', error);
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;