// Every project and its text lives here, so wording is changed in one place.
// Pushing a change to this file rebuilds the live site on GitHub.

export const profile = {
  name: "Tony Tu",
  line: "I build AI tools for engineers, and the boards, firmware and robots underneath.",
  sub: "Mechatronics engineer (BE Hons, University of Canterbury, 2026). Christchurch, New Zealand.",
  email: "tony888.tu@gmail.com",
  github: "https://github.com/UTYNOT",
};

export type Area = "ai" | "embedded" | "robotics" | "mechanical";
export const areas: { id: Area; title: string; blurb: string }[] = [
  { id: "ai", title: "AI and software", blurb: "LLM tools, backends and computer vision." },
  { id: "embedded", title: "Electrical and embedded", blurb: "Sensor boards, firmware and power electronics." },
  { id: "robotics", title: "Robotics and control", blurb: "Robots and control loops." },
  { id: "mechanical", title: "Mechanical and modelling", blurb: "Machine design, structures and simulation." },
];

export type CaseStudy = {
  problem: string;
  did: string[];
  how: string;
  result: string;
};

export type Project = {
  id: string;
  number: string;
  title: string;
  tag: string;
  when: string;
  hook: string;
  stack: string[];
  award?: string;
  area: Area;
  demo: string;
  study: CaseStudy;
  figures?: { src: string; caption: string }[];
  // Steps the data passes through, drawn as a row of boxes on projects with no photos.
  flow?: string[];
};

export const projects: Project[] = [
  {
    id: "assistant",
    area: "ai",
    number: "01",
    title: "Offline AI assistant for engineers",
    tag: "AI system",
    when: "Argus ManuTech, Nov 2026 to present",
    hook: "An AI assistant that runs on the engineer's own PC, so customer documents never leave it.",
    stack: ["Python", "Ollama", "RAG", "SQLite vector index", "embeddings", "tool calling"],
    demo: "assistant",
    study: {
      problem:
        "Engineers work across many documents for each job, and customer data cannot go to a cloud AI.",
      did: [
        "Talked with operators and engineers first to find out what was missing from their work instructions and what slowed them down.",
        "Built the assistant in Python on local models through Ollama, with retrieval augmented generation over a SQLite vector index.",
        "Wrote the tools the model calls: look things up, compare documents, check a document against its drawing, and fill in tables.",
        "Made every answer show the file and page it came from, so engineers can check it.",
        "Made every proposed Word edit wait on an approval card until an engineer accepts it.",
        "Set up tests on mock projects and held one project back to use only for scoring.",
      ],
      how: "Each job is a folder of documents that the assistant indexes. A question is matched against the index, the model calls tools to read the right parts, and the answer comes back with its sources. Any change to a document is proposed, never written straight away.",
      result:
        "Today it answers questions across a job's documents with the source of each fact, and proposes Word edits for an engineer to approve. The next step is letting engineers make the same change in many places at once.",
    },
  },
  {
    id: "heat",
    area: "embedded",
    number: "04",
    title: "Thermocouple array and 3D heat view",
    tag: "Embedded and visualisation",
    when: "Argus ManuTech, Nov 2025 to Feb 2026",
    hook: "A sensor array that shows how heat moves through viscous products, so heaters can be designed to warm them more evenly.",
    stack: ["KiCad", "STM32F413", "MAX31855", "MicroPython", "UART", "JavaScript", "Three.js"],
    demo: "heat",
    study: {
      problem:
        "A base heater warms a container of viscous product from underneath. One probe cannot show where the heat goes, so it is hard to design a heater that warms it evenly.",
      did: [
        "Designed a low cost thermocouple array that scales to 256 channels.",
        "Designed the sensor PCB in KiCad and populated it. The board carries MAX31855 thermocouple chips, shift registers, regulators and IO expanders. An STM32F413 reads the chips over SPI.",
        "Wrote the MicroPython firmware that streams readings over UART.",
        "Wrote a browser app in JavaScript and Three.js that shows each thermocouple as a live, colour coded 3D cube, with calibration and replay.",
        "Built the 16 sensor version and tested it in a tank of water.",
      ],
      how: "The MCU reads each thermocouple chip in turn and sends a line of temperatures over serial. The browser reads it through the Web Serial API and colours each cube from blue when cold, through green, to red when hot.",
      result:
        "The 16 sensor version worked in a tank test with boiling water and dye.",
    },
    figures: [
      { src: "images/heat-box.jpg", caption: "The finished enclosure." },
      { src: "images/heat-view.jpg", caption: "The browser app with a recorded file loaded. Each cube is one thermocouple at its set position, and its colour follows the temperature." },
      { src: "images/heat-pcb.jpg", caption: "The sensor PCB on the bench." },
      { src: "images/heat-inside.jpg", caption: "Inside the enclosure: the STM32F413 Nucleo board that reads the sensor PCB." },
    ],
  },
  {
    id: "robocup",
    area: "robotics",
    number: "06",
    title: "RoboCup weight collecting robot",
    tag: "Robotics competition",
    when: "University of Canterbury, 2025, team of three",
    hook: "An autonomous robot that finds weights in an arena, collects them and drives home to its base.",
    stack: ["C++", "Teensy 4.0", "task scheduler", "time of flight sensors", "IMU", "colour sensor"],
    award: "8th of 40",
    demo: "robocup",
    study: {
      problem: "Build a robot that searches an arena on its own, tells weights apart from walls and obstacles, collects them and brings them back to its own base before time runs out.",
      did: [
        "Proposed the collection drum in my concept design report. It works like a combine harvester reel, and the robot we built uses this kind of drum.",
        "Wrote the sensor code: time of flight distance sensors on an I2C expander, the IMU and the colour sensor.",
        "Wrote the navigation code, including reversing and the return to base, which the robot finds by its colour.",
        "Worked on weight detection and the collection mechanism with the team.",
      ],
      how: "A cooperative task scheduler runs sensor reads, averaging, motor control, weight scanning, collection and return to base as separate tasks. Weights show up as a gap between the lower and upper distance sensors, since a weight is short and a wall is tall.",
      result: "The robot searched the arena, collected weights and returned to its base on its own. We placed 8th of 40 teams.",
    },
    figures: [
      { src: "images/robocup-arena.jpg", caption: "The robot in the arena." },
      { src: "images/robocup-drum.jpg", caption: "The collection drum up close." },
      { src: "images/robocup-front.jpg", caption: "Front view of the robot." },
      { src: "images/robocup-bench.jpg", caption: "On the bench during testing." },
      { src: "images/robocup-drum-cad.png", caption: "CAD of the collection drum from my concept design." },
      { src: "images/robocup-flowchart.png", caption: "Navigation flowchart from my concept design." },
    ],
  },
  {
    id: "qtech",
    area: "ai",
    number: "02",
    title: "Remote telemetry backend for QTech",
    tag: "Honours project",
    when: "University of Canterbury, 2026",
    hook: "A cloud backend for low power telemetry units at remote sites, built in a team of five.",
    stack: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS EC2", "CoAP", "CBOR", "LLM tool calling"],
    demo: "qtech",
    study: {
      problem:
        "QTech hosted everything locally and wanted to move to the cloud. Their units sit at remote sites and send data over cellular, with satellite as a fallback. Every byte costs money.",
      did: [
        "Designed the backend and deployed it as Docker containers on AWS EC2, using FastAPI and PostgreSQL.",
        "Built the endpoint that receives small CBOR messages from the units over CoAP. Served the dashboard over HTTPS.",
        "Worked with the team to bring up cellular communications on an existing device with modem AT commands, so we could post real test data.",
        "Added an AI assistant that can only reach data through tools scoped to the user's permissions. Any change it suggests stays a proposal until an authorised user confirms it.",
      ],
      how: "The unit wakes, connects over cellular (or satellite if cellular fails), sends a small CBOR message over CoAP and sleeps. The backend stores it by organisation and device, and the dashboard reads it over HTTPS.",
      result:
        "Real hardware sent data through the cellular network to the backend, and the dashboard showed it. We wrote a setup guide so another engineer can rebuild it.",
    },
    figures: [
      { src: "images/qtech-dashboard.jpg", caption: "The project dashboard showing one sensor. The readings in this screenshot are made-up test data." },
      { src: "images/qtech-overview.jpg", caption: "The sensor overview, also with made-up test data." },
    ],
    flow: ["Telemetry unit", "Cellular or satellite", "CoAP with CBOR", "FastAPI backend", "PostgreSQL", "Dashboard over HTTPS"],
  },
  {
    id: "steps",
    area: "embedded",
    number: "05",
    title: "Fitness Monitor, a step counter",
    tag: "Embedded firmware",
    when: "Embedded software course, 2026",
    hook: "A step counter in C on FreeRTOS for a TI Tiva board, built in a team of three.",
    stack: ["C", "FreeRTOS", "TI Tiva TM4C123", "unit testing", "CI", "UART"],
    demo: "steps",
    study: {
      problem: "Count steps reliably from an accelerometer on a small microcontroller while the display, buttons and other tasks keep running.",
      did: [
        "Built the UART interface for commands and data.",
        "Built the activity timer feature and moved shared state behind mutex guards.",
        "Added the temperature sensor with acceptance tests.",
        "Set task priorities, wrote the decision record for them, and fixed the CI pipeline.",
      ],
      how: "Accelerometer readings are smoothed with a moving average, then the size of the acceleration is compared with two thresholds. Crossing the upper one counts a step. The reading has to drop below the lower one before the next step can count, so one bounce is never counted twice.",
      result: "A working step counter built to the course spec, with its automated tests running in CI.",
    },
    flow: ["Accelerometer", "Moving average", "Two thresholds", "Step count"],
  },
  {
    id: "pendulum",
    area: "robotics",
    number: "07",
    title: "Balancing an inverted pendulum",
    tag: "Control systems",
    when: "Control systems course, 2026",
    hook: "A state space model with LQR and pole placement controllers, compared against data from the lab rig.",
    stack: ["Python", "SciPy", "state space", "LQR", "pole placement"],
    demo: "pendulum",
    study: {
      problem: "Keep a pendulum upright on a motor driven cart and move the cart to a new position without the pendulum falling.",
      did: [
        "Built the state space model of the cart, pendulum and motor.",
        "Designed an LQR controller and a pole placement controller and compared them in simulation and against lab data.",
        "Extended the work to a three cart system.",
      ],
      how: "The controller measures the cart position, the pendulum angle and how fast each is changing, and sets the motor voltage from a weighted sum of all four. LQR picks the weights by trading off error against effort. Pole placement picks them from where you want the closed loop poles to sit.",
      result: "My three cart model matched the real carts closely. On the single pendulum rig, LQR kept the pendulum within a few degrees of upright, but the cart moved more than my simulation predicted.",
    },
    figures: [
      { src: "images/pend-lqr.png", caption: "Top: cart position after a step input. Bottom: pendulum angle. Blue is my simulation, red and orange are the real rig. The real cart overshoots more than the model." },
      { src: "images/pend-three_cart.png", caption: "The third cart following a square wave: my model in blue, the real cart in orange. They track closely." },
    ],
  },
  {
    id: "ur5",
    area: "robotics",
    number: "08",
    title: "UR5 coffee robot",
    tag: "Robotics",
    when: "Robotics course, 2026, team of three",
    hook: "A UR5 robot arm programmed to make a coffee, planned in RoboDK and run on the real robot.",
    stack: ["Python", "RoboDK", "UR5", "transformation matrices"],
    demo: "ur5",
    study: {
      problem: "Get a UR5 arm to run a coffee making sequence across several machines without collisions, on the real robot and not only in simulation.",
      did: [
        "Programmed the grinder tool tasks, the cup dispenser and most of the transitions in a 22 task sequence.",
        "Worked out transformation matrices from known points on each machine.",
        "Tested each move in RoboDK before running it on the robot.",
        "Modelled the cost of the robot against a human operator.",
      ],
      how: "Each machine has a frame found from measured points. Tasks are written relative to those frames in Python, checked in RoboDK, then sent to the arm.",
      result: "Each of the 22 tasks was checked in RoboDK before it went to the real UR5.",
    },
    flow: ["Measured points", "Machine frames", "Python tasks", "RoboDK check", "UR5 arm"],
    figures: [
      { src: "images/ur5-cost-total.png", caption: "Cost model: total cost over five years for a human operator and the UR5. The lines cross at about 0.6 years." },
      { src: "images/ur5-cost-cup.png", caption: "Cost model: cost per cup falls as the robot runs longer." },
    ],
  },
  {
    id: "hand",
    area: "ai",
    number: "03",
    title: "Hand gesture control",
    tag: "Computer vision",
    when: "Computer vision course, 2026",
    hook: "Webcam gesture recognition from hand landmarks, fast enough to control a computer live.",
    stack: ["Python", "OpenCV", "MediaPipe", "Random Forest"],
    award: "93.8% live accuracy",
    demo: "hand",
    study: {
      problem: "Tell six hand gestures apart from a normal webcam, quickly enough to control a computer live.",
      did: [
        "Recorded webcam clips of each gesture.",
        "Turned MediaPipe's 21 hand landmarks into feature vectors.",
        "Trained and evaluated a Random Forest, then ran it live.",
      ],
      how: "MediaPipe finds the 21 landmarks on the hand in each frame. Distances and angles between them become features, and the Random Forest picks the gesture.",
      result: "Recognises six gestures live on a webcam, at 93.8% accuracy over 35 live tests per gesture.",
    },
    figures: [
      { src: "images/gesture-live.jpg", caption: "Live detection: the 21 hand landmarks, the gesture it read and its confidence." },
      { src: "images/gesture-confusion.png", caption: "Results on the recorded test frames. Each row is the true gesture and each column the prediction. Nearly everything sits on the diagonal. The main mix up is 20 frames of pointer right read as crossed." },
    ],
  },
  {
    id: "snow",
    area: "mechanical",
    number: "09",
    title: "Snow in the sunshine: a 2D heat simulation",
    tag: "Numerical modelling",
    when: "Modelling course, 2025",
    hook: "Heat moving through snow under the sun, solved in Python and checked against COMSOL.",
    stack: ["Python", "finite differences", "COMSOL", "optimisation"],
    demo: "snow",
    study: {
      problem: "Work out how warm a block of snow gets through a day of sun, and show the answer can be trusted.",
      did: [
        "Wrote a finite difference (FTCS) solver for the 2D heat equation in Python.",
        "Verified it with manufactured solutions: the error fell at the expected rate in space and in time.",
        "Built the same model in COMSOL and ran a mesh convergence study with linear, quadratic and cubic elements.",
        "Fitted the unknown solar heating parameters to temperature probe data with an optimisation study.",
      ],
      how: "The solver steps the temperature grid forward in time with a solar heat source that fades with depth. A manufactured solution gives a known answer to test the code against before it is used on the real problem.",
      result: "The Python and COMSOL models gave similar maximum temperatures over the day, and both converged at the expected order.",
    },
    figures: [
      { src: "images/snow-python-comsol.png", caption: "Hottest point in the snow over one day: my Python solver in blue, COMSOL in red. They stay within about 2 K of each other." },
      { src: "images/snow-convergence.png", caption: "Error falling as the mesh gets finer. Steeper is better: slopes of about 2, 3 and 4 for linear, quadratic and cubic elements." },
    ],
  },
];

projects.sort((a, b) => a.number.localeCompare(b.number));

// imagesLabel says what the real pictures are, since some are CAD or scope captures and not photos.
export type More = { area: Area; title: string; tag: string; text: string; stack: string; link?: string; images?: string[]; imagesLabel?: string };

export const more: More[] = [
  { area: "ai", title: "Openfield farm monitoring", tag: "In development", text: "Farm sensors on one dashboard. I work on the ESP32 gateway firmware and the FastAPI backend, with two others.", stack: "ESP-IDF, C, FastAPI, Next.js, Supabase", link: "https://www.useopenfield.com" },
  { area: "ai", title: "Hackathon LLM extension", tag: "4th of 18", text: "A Chrome extension that sends tab and microphone audio to an LLM. Built in a weekend with a teammate.", stack: "JavaScript, Python, LLM API" },
  { area: "embedded", title: "Line following robot sensor board", tag: "PCB design", text: "I designed the sensor PCB for a line following robot in KiCad, and its wheel and mounts in SolidWorks.", stack: "KiCad, SolidWorks" },
  { area: "embedded", title: "Lift controller", tag: "PLC", text: "Omron PLC program for a lift, with a scheduler that picks people up along the way.", stack: "Omron CX Programmer" },
  { area: "embedded", title: "Go kart current mode controller", tag: "Power electronics", text: "A UC3843 current mode control board that lets the pedal set the motor current. The PWM ran at 2.4 kHz against a 2.5 kHz target. We retuned the PI loop after it overshot.", stack: "UC3843, op amps, PI control, PCB design", images: ["images/gokart-pcb.jpg", "images/gokart-isense.jpg", "images/gokart-pwm.jpg"], imagesLabel: "Layout and scope captures" },
  { area: "embedded", title: "Wacky Racers: a head steered RC car", tag: "PCB and firmware", text: "A hat that steers an RC car when you tilt your head. I did most of the hat's PCB and firmware: accelerometer, radio link, low power mode.", stack: "SAM4S, C, ADXL345, nRF24L01, PCB design" },
  { area: "mechanical", title: "Bearing housing and shaft design", tag: "Machine design", text: "Shaft, bearing and housing for a chain driven rotating cage, drawn up in SolidWorks.", stack: "SolidWorks, machine elements", images: ["images/bearing-cad.jpg"], imagesLabel: "CAD" },
  { area: "mechanical", title: "Aluminium structure designed to fail at a predicted load", tag: "Design and test", text: "We predicted the load an aluminium structure would fail at. It failed within 25% of our prediction, which was the target.", stack: "SolidWorks, materials testing", images: ["images/alu-cad.jpg", "images/alu-dogbone.jpg"], imagesLabel: "CAD and test piece" },
];

export const skills = [
  { group: "AI", items: ["LLMs", "RAG", "embeddings", "SQLite vector search", "tool calling", "agents", "Ollama", "OpenCV", "MediaPipe", "Random Forest"] },
  { group: "Software", items: ["Python", "FastAPI", "PostgreSQL", "Docker", "AWS EC2", "REST APIs", "JavaScript", "Three.js", "MATLAB", "unit testing", "CI"] },
  { group: "Embedded and robotics", items: ["C", "C++", "FreeRTOS", "STM32", "MicroPython", "KiCad", "Altium", "Kalman filters", "sensor fusion", "PID control", "RoboDK"] },
];
