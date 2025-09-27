const express = require('express');
const fs = require('fs/promises'); 
const path = require('path');
const app = express();
const port = 3000;

const API_DATA = { id: 123, name: 'Lab 2' };
const DELAY_MS = 1000;
const FILE_PATH = path.join(__dirname, 'sample.txt');

try {
    const fsSync = require('fs');
    fsSync.writeFileSync(FILE_PATH, 'This is the content of the asynchronously read file by the server.\n\nLab 2: Success!');
    console.log(`[SETUP] Created dummy file at: ${path.basename(FILE_PATH)}`);
} catch (error) {
    console.error(`[SETUP ERROR] Could not create dummy file: ${error.message}`);
}

const fetchDataCallback = (callback) => {
    console.log(`[Callback] Simulating data fetch...`);
    setTimeout(() => {
        const success = Math.random() < 0.95; 
        if (success) {
            callback(null, API_DATA);
        } else {
            callback(new Error("Simulated network timeout (Callback)."), null);
        }
    }, DELAY_MS);
};

const fetchDataPromise = () => {
    return new Promise((resolve, reject) => {
        console.log(`[Promise/Async] Simulating data fetch...`);
        setTimeout(() => {
            const success = Math.random() < 0.95; 
            if (success) {
                resolve(API_DATA);
            } else {
                reject(new Error("Simulated network timeout (Promise)."));
            }
        }, DELAY_MS);
    });
};

const simulateDelay = (ms, message) => {
    return new Promise(resolve => {
        if (message) console.log(message);
        setTimeout(resolve, ms);
    });
};

app.get('/callback', (req, res) => {
    res.type('text/plain');
    res.write(`[START] Hitting /callback...\n`);
    fetchDataCallback((err, data) => {
        if (err) {
            console.error(`[Callback] Error: ${err.message}`);
            res.status(500).end(`\n[ERROR] Data fetching failed (Callback): ${err.message}`);
            return;
        }
        console.log(`[Callback] Data received: ${JSON.stringify(data)}`);
        res.end(`\n[SUCCESS] Data fetched via callback: ${JSON.stringify(data)}`);
    });
});

app.get('/promise', (req, res) => {
    res.type('text/plain');
    res.write(`[START] Hitting /promise...\n`);
    fetchDataPromise()
        .then(data => {
            console.log(`[Promise] Data received: ${JSON.stringify(data)}`);
            res.end(`\n[SUCCESS] Data fetched via Promise: ${JSON.stringify(data)}`);
        })
        .catch(error => {
            console.error(`[Promise] Error: ${error.message}`);
            res.status(500).end(`\n[ERROR] Data fetching failed (Promise): ${error.message}`);
        });
});

app.get('/async', async (req, res) => {
    res.type('text/plain');
    res.write(`[START] Hitting /async...\n`);
    try {
        const data = await fetchDataPromise();
        console.log(`[Async/Await] Data received: ${JSON.stringify(data)}`);
        res.end(`\n[SUCCESS] Data fetched via async/await: ${JSON.stringify(data)}`);
    } catch (error) {
        console.error(`[Async/Await] Error: ${error.message}`);
        res.status(500).end(`\n[ERROR] Data fetching failed (Async/Await): ${error.message}`);
    }
});

app.get('/file', async (req, res) => {
    res.type('text/plain');
    res.write(`[START] Hitting /file to read ${path.basename(FILE_PATH)} asynchronously...\n`);
    try {
        const data = await fs.readFile(FILE_PATH, { encoding: 'utf8' });
        console.log(`[File Read] Content read successfully.`);
        res.end(`\n[SUCCESS] File Content Read:\n---\n${data.trim()}\n---`);
    } catch (error) {
        console.error(`[File Read] Error reading file: ${error.message}`);
        res.status(500).end(`\n[ERROR] Could not read file: ${error.message}\n(Ensure ${path.basename(FILE_PATH)} exists)`);
    }
});

app.get('/chain', async (req, res) => {
    const userId = 'user_987';
    res.type('text/plain');
    res.write(`[START] Hitting /chain for sequential processing (Total estimated time: 2.7s)...\n`);

    try {
        await simulateDelay(500, `\n[Chain] Step 1: Simulating LOGIN for ${userId}...`);
        res.write(`[LOG] 1. User ${userId} logged in after 500ms.\n`);

        await simulateDelay(1500, `[Chain] Step 2: Simulating FETCH DATA...`);
        const data = API_DATA;
        res.write(`[LOG] 2. Data fetched: ${JSON.stringify(data)} after 1500ms.\n`);

        await simulateDelay(700, `[Chain] Step 3: Simulating RENDER...`);
        res.write(`[LOG] 3. Page rendered after 700ms.\n`);

        res.end(`\n[SUCCESS] Chained process complete for user ${userId}.`);

    } catch (error) {
        console.error(`[Chain] Error in sequential process: ${error.message}`);
        res.status(500).end(`\n[ERROR] Chained process failed: ${error.message}`);
    }
});

app.listen(port, () => {
    console.log(`\n--- CPAN 212 LAB 2 Server Running ---`);
    console.log(`Server is running on http://localhost:${port}`);
    console.log(`\nEndpoints to test (open in browser or use curl/Postman):`);
    console.log(`- /callback: http://localhost:${port}/callback`);
    console.log(`- /promise: http://localhost:${port}/promise`);
    console.log(`- /async: http://localhost:${port}/async`);
    console.log(`- /file: http://localhost:${port}/file`);
    console.log(`- /chain: http://localhost:${port}/chain`);
    console.log(`--------------------------------------\n`);
});