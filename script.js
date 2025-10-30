document.addEventListener('DOMContentLoaded', () => {
    // Initial variable declarations
    const draggables = document.querySelectorAll('.draggable-item');
    // dropZones will be re-selected after shuffling, but we keep the audio elements here
    const scoreDisplay = document.getElementById('score-display');
    const mansionMusic = document.getElementById('mansion-music');
    const finishSound = document.getElementById('finish-sound');
    
    let score = 0;
    let draggedItem = null;
    let hasInteracted = false; // Flag for controlling background music

    // --- NEW: Fisher-Yates (Knuth) Shuffle Function for randomization ---
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]]; // Swap elements
        }
    }
    
    // --- NEW: Randomize the Purpose Cards on startup (MUST run before dropZone listeners are attached) ---
    const purposeColumn = document.querySelector('.purpose-column');
    // 1. Convert NodeList of all purpose cards to a true Array for shuffling
    const purposeCards = Array.from(document.querySelectorAll('.purpose-card')); 
    
    // 2. Shuffle the array
    shuffleArray(purposeCards);
    
    // 3. Clear and re-append the shuffled cards to the DOM (reorders them visually)
    purposeCards.forEach(card => {
        purposeColumn.appendChild(card);
    });
    
    // 4. Re-select the drop zones now that they are in their final, randomized DOM order
    const dropZones = document.querySelectorAll('.drop-zone'); 


    // --- AUDIO CONTROL: Start music on first user click ---
    function startMusicOnInteraction() {
        if (!hasInteracted) {
            mansionMusic.play().catch(error => {
                // Console error if playback is blocked, but user interaction should prevent this
                console.warn("Audio playback prevented:", error);
            });
            hasInteracted = true;
            // Remove the listener after the first successful interaction
            document.removeEventListener('click', startMusicOnInteraction);
            document.removeEventListener('touchstart', startMusicOnInteraction);
        }
    }
    
    // Attach event listeners for initial music playback
    document.addEventListener('click', startMusicOnInteraction);
    document.addEventListener('touchstart', startMusicOnInteraction);

    // --- SCORE MANAGEMENT ---
    function updateScore(points) {
        score += points;
        scoreDisplay.textContent = `SCORE: ${score}`;
    }

    // Initialize score display
    updateScore(0); 

    // --- DRAGGING SCROLL FIX ---
    function autoScroll(e) {
        const edgeSize = 100; 
        const scrollSpeed = 20; 

        // Scroll down if mouse near bottom edge of the viewport
        if (e.clientY > window.innerHeight - edgeSize) {
            window.scrollBy(0, scrollSpeed);
        }
        // Scroll up if mouse near top edge of the viewport
        else if (e.clientY < edgeSize) {
            window.scrollBy(0, -scrollSpeed);
        }
    }
    
    // --- 1. DRAG START/END EVENTS (on the Tool Cards) ---
    draggables.forEach(item => {
        item.addEventListener('dragstart', (e) => {
            draggedItem = e.target;
            e.dataTransfer.setData('text/plain', draggedItem.id);
            setTimeout(() => {
                draggedItem.classList.add('is-dragging');
            }, 0);
            
            // Start listening for mouse movement to enable scrolling
            document.addEventListener('drag', autoScroll);
        });

        item.addEventListener('dragend', () => {
            draggedItem.classList.remove('is-dragging');
            
            // Stop listening for mouse movement when dragging ends
            document.removeEventListener('drag', autoScroll);
        });
    });

    // --- 2. DROP ZONE EVENTS (on the Purpose Cards - uses the shuffled 'dropZones') ---
    dropZones.forEach(zone => { 
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('drag-over');
        });

        zone.addEventListener('dragleave', () => {
            zone.classList.remove('drag-over');
        });

        // Drop Logic
        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('drag-over');
            
            const toolId = e.dataTransfer.getData('text/plain');
            const draggedTool = document.getElementById(toolId);
            
            const requiredMatch = draggedTool.getAttribute('data-match');
            const currentZoneId = zone.id;

            if (requiredMatch === currentZoneId) {
                // Correct Match Logic: +2 Points
                updateScore(2); 
                
                // 1. Lock the drop zone with a green glow
                zone.classList.add('matched');
                zone.innerHTML = ''; // Clear the definition text
                zone.style.height = draggedTool.offsetHeight + 'px'; // Set height to fit the tool
                
                // 2. Move the tool into the drop zone
                zone.appendChild(draggedTool);
                
                // 3. Prevent further dragging/dropping on the matched items
                draggedTool.setAttribute('draggable', 'false');
                draggedTool.classList.remove('draggable-item');
                draggedTool.style.cursor = 'default';
                
                // 4. Update the appearance of the tool card after matching
                draggedTool.style.border = '1px solid #33ff33';
                draggedTool.style.boxShadow = '0 0 10px #33ff33';
                
                checkCompletion();

            } else {
                // Incorrect Match Logic: -1 Point
                updateScore(-1); 
                // Optional: Play a "wrong" sound effect here if you have one.
            }
        });
    });
    
    // --- NEW: Function to create and display the 'Next Level' button ---
    function createNextLevelButton() {
        const gameContainer = document.querySelector('.game-container');
        
        const nextLevelButton = document.createElement('a');
        nextLevelButton.href = 'softnettools.html'; // Link to the next game page
        nextLevelButton.textContent = 'PROCEED TO FLOOR 2: SOFTWARE TOOLS';
        nextLevelButton.classList.add('next-level-button');
        
        // Append the button to the game container
        gameContainer.appendChild(nextLevelButton);
    }

    // --- 3. GAME COMPLETION CHECK (Now calls the button function) ---
    function checkCompletion() {
        const remainingDraggables = document.querySelectorAll('.draggable-item').length;
        if (remainingDraggables === 0) {
            // Stop background music and play success sound
            mansionMusic.pause();
            finishSound.play().catch(error => {
                 console.warn("Finish sound playback failed:", error);
            });
            
            const gameContainer = document.querySelector('.game-container');
            const completionMessage = document.createElement('div');
            completionMessage.classList.add('completion-message');
            completionMessage.innerHTML = `<h2>// ACCESS GRANTED: ALL TOOLS IDENTIFIED //</h2><p>Final Score: ${score}. Floor 1: Basic Networking Tools complete!</p>`;
            gameContainer.appendChild(completionMessage);

            // Add futuristic completion styling
            document.body.style.boxShadow = '0 0 50px var(--color-primary-neon)';
            
            // *** CALL THE NEW BUTTON FUNCTION ***
            createNextLevelButton();
        }
    }
});