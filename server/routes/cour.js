const express = require('express');
const fs = require('fs').promises;                                                                       // import the one with promise cuz we're doing async here 
const path = require('path');                                                                      //to load node.js built in path module, which helps to worki with files and folder pathes in a way that is cricrossed (works on windows, mac, linux etc), safe and clean!!


const router = express.Router();                                                                         // create a new router object to define routes for courses
const DATA_PATH = path.join(__dirname, '../data/cour.json');                                                                       // __dirname is a special variable in Node.js that gives the absolute path of the directory where the current file is located..
                                                                                                                                          // We use path.join to combine __dirname with '../data/courses.json' to get the full path to the courses.json file located in the data folder one level up from the current directory
                                                                                                                                          //it's like _diename give's the whole absulout path up to this file;  and we manually add the rest of the path of ouur json file. wombining them using path.join();

                                                                                                                                          //helper function to read the files (async obv)

async function readCourses() {
  const data = await fs.readFile(DATA_PATH, 'utf-8');                                                                                                                                             // read the file as a string using utf-8 encoding
  return JSON.parse(data || []);                                                                             // parse the string into a JavaScript object/array and return it like a queen
}


                                                                                                                                          // helper function to write to the file (async too)
async function writeCourses(courses) {
    const tmpPath = DATA_PATH + '.tmp';                                                                                  // create a temporary file path by appending .tmp to the original data path so we don't mess up the original file if something goes wrong
    await fs.writeFile(tmpPath, JSON.stringify(courses, null, 2), 'utf8');              // write the courses data to the temporary file as a pretty-printed JSON string
    await fs.rename(tmpPath, DATA_PATH);                                                                              // rename the temporary file to the original file path, effectively replacing it atomically (so we're wroking safely)

  }

  
  // now we'll be talking GET courses (with optional search q))

  router.get('/', async (req, res, next) => {                                        // define a route handler for GET requests to the root path of this router
    try {
      const q = (req.query.q || '').toLowerCase();                                     // get the search query parameter 'q' from the request and convert it to lowercase for case-insensitive searching
      let courses = await readCourses();                                              // read the courses data from the JSON file
  
      if (q) {                                                                         // if a search query is provided, filter the courses based on the title or professor name
        courses = courses.filter(c =>                                              // filter the courses array and c is just a temporary variable representing each course in the courses array.
 (c.title && c.title.toLowerCase().includes(q)) ||                                    // check if the course title includes the search query
          (c.professor && c.professor.toLowerCase().includes(q))                          // check if the professor name includes the search query
        );

          //  If no matches found, return a message
      if (courses.length === 0) {
        return res.status(404).json({ message: 'il ne n\'existe past ' });
      }
      }
      res.json(courses);                                                                                     // send the (possibly filtered) courses data as a JSON response
    } catch (err) {                                                                                // if any error occurs, pass it to the next middleware (error handler)
      next(err);                                                                               // pass the error to the next middleware
    }                   
  });


  // --- GET /courses/:id 
router.get('/:id', async (req, res, next) => {// define a route handler for GET requests to /:id path of this router
    try {
      const id = Number(req.params.id); // extract the course ID from the request parameters and convert it to a number
      let courses = await readCourses(); 
      const course = courses.find(c => c.id === id);
      if (!course) return res.status(404).json({ error: 'Cour n\'existe past!!' });
      res.json(course);
    } catch (err) {
      next(err);
    }
  });


// --- POST /courses  (create) 

router.post('/', async (req, res, next) => {
    try {
      const { title, professor, description, pdfUrl } = req.body;                         // extract title, professor, and description from the request body
      if (!title || !professor) {
        return res.status(400).json({ error: 'title and professor are required' }); 
      }
  
      const courses = await readCourses(); 
      const newCourse = {   
        id: Date.now(),                                                                                                                             // simple id strategy for demo
        title,
        professor,
        description: description || '',
        pdf: pdfUrl || ''                                                                                                      // store the pdfUrl in the pdf field
        

      };
      courses.push(newCourse);
      await writeCourses(courses);
      res.status(201).json(newCourse);
    } catch (err) {
      next(err);
    }
  });


  // --- DELETE /courses/:id



router.delete('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);                                                                              // extract the course ID from the request parameters and convert it to a number
    let courses = await readCourses();
    const initialLen = courses.length;                                                                                                         // store the initial length of the courses array
    courses = courses.filter(c => c.id !== id);                                                                               // filter out the course with the specified ID  
                                                                                                          //It loops through every item in the array aaaand It keeps only the items where the callback returns true.



    if (courses.length === initialLen) {
      return res.status(404).json({ error: 'Course not found' });
    }

    await writeCourses(courses); // write the updated courses array back to the file
    res.json({ message: 'Course deleted' });
  } catch (err) {
    next(err);
  }
});


// --- PUT /courses/:id  (update)




router.put('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { title, professor, description, pdf } = req.body;
    const courses = await readCourses();
    const idx = courses.findIndex(c => c.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Course not found' });

    if (title !== undefined) courses[idx].title = title;
    if (professor !== undefined) courses[idx].professor = professor;
    if (description !== undefined) courses[idx].description = description;
    if (pdf !== undefined) courses[idx].pdf = pdf; //  update pdf if provided


    await writeCourses(courses);
    res.json(courses[idx]);
  } catch (err) {
    next(err);
  }
});

  module.exports = router;// export the router object so it can be used in other parts of the application (like server.js) and so the server don't crash at startup
