// BAD NODE.JS CODE SAMPLE (intentionally problematic)

const express = require('express');
const app = express();
const MongoClient = require('mongodb').MongoClient;
const fs = require('fs');

// Global mutable state for DB – bad practice
let db = null;

// Hard‑coded connection string, no retries or env vars
MongoClient.connect('mongodb://localhost:27017', function(err, client){
    if(err){
        console.log('DB connection failed but continuing anyway'); // ignores failure
    }
    db = client.db('baeru');
});

// Blocking, synchronous logger middleware placed AFTER route (wrong order)
function log(req, res, next){
    // Sync file write blocks the event loop for every request
    fs.appendFileSync('server.log', new Date() + ' ' + req.method + ' ' + req.url + '\n');
    next();
}

app.get('/users/:id', function(req, res){
    // No input validation – possible injection if you move to SQL later
    const id = req.params.id;

    // Inefficient query (full collection scan because 'id' not indexed) + using toArray unnecessarily
    db.collection('users').find({ id: id }).toArray(function(err, docs){
        if(err){
            // Leaks internal error structure
            return res.status(500).send(err);
        }
        if(!docs.length){
            return res.status(404).send('User not found');
        }
        // Sends entire user doc, no field-level filtering
        res.send(docs[0]);
    });
});

app.use(log);

// No graceful shutdown handling, no health check route
app.listen(3000);
console.log('Server started on port 3000');
