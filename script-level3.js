document.addEventListener('DOMContentLoaded', () => {
    // Initial variable declarations
    const draggables = document.querySelectorAll('.draggable-item');
    const scoreDisplay = document.getElementById('score-display');
    const mansionMusic = document.getElementById('mansion-music');
    const finishSound = document.getElementById('finish-sound');
    
    let score = 0;
    let draggedItem = null;
    let hasInteracted = false; // Flag for controlling background music

    // --- 1. SETUP FUNCTIONS (Music, Shuffle, Score) ---

    // AUDIO CONTROL: Start music on first user click/touch
    function startMusicOnInteraction() {
        if (!hasInteracted) {
            mansionMusic.play().catch(error => {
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

    // SCORE MANAGEMENT
    function updateScore(points) {
        score += points;
        scoreDisplay.textContent = `SCORE: ${score}`;
    }

    // Fisher-Yates (Knuth) Shuffle Function for randomization
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]]; // Swap elements
        }
    }
    
    // Randomize the Purpose Cards on startup (MUST run before dropZone listeners are attached)
    const purposeColumn = document.querySelector('.purpose-column');
    // 1. Convert NodeList of all purpose cards to a true Array for shuffling
    const purposeCards = Array.from(document.querySelectorAll('.purpose-card')); 
    
    // 2. Shuffle the array
    shuffleArray(purposeCards);
    
    // 3. Clear and re-append the shuffled cards to the DOM (reorders them visually)
    purposeCards.forEach(card => {
        purposeColumn.appendChild(card);
    });

    // Re-select drop zones after shuffling to ensure order doesn't matter
    const dropZones = document.querySelectorAll('.drop-zone');
    
    
    // --- 2. DRAG AND DROP LISTENERS ---

    // DRAG START: Set the item being dragged
    draggables.forEach(draggable => {
        draggable.addEventListener('dragstart', (e) => {
            draggedItem = draggable;
            // For touch devices
            e.dataTransfer.setData('text/plain', e.target.id);
            // Add styling feedback
            draggable.classList.add('dragging');
        });

        draggable.addEventListener('dragend', () => {
            draggable.classList.remove('dragging');
        });

        // Touch event handlers for mobile
        draggable.addEventListener('touchstart', (e) => {
            draggedItem = draggable;
            draggable.classList.add('dragging');
            // Prevent scrolling
            e.preventDefault(); 
        }, { passive: false });
    });


    // DROP ZONE LOGIC
    dropZones.forEach(zone => {
        // Dragover: Necessary to allow a drop
        zone.addEventListener('dragover', e => {
            e.preventDefault(); 
            zone.classList.add('drag-over');
        });

        // Dragleave: Remove drag-over styling
        zone.addEventListener('dragleave', () => {
            zone.classList.remove('drag-over');
        });

        // Drop: The core matching logic
        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('drag-over');

            if (!draggedItem) return;

            const droppedToolId = draggedItem.id;
            const dropZoneId = zone.id;

            // Check if the tool ID (e.g., 'ping-tool') matches the purpose ID (e.g., 'ping-purpose')
            // by removing the '-tool' and checking if it matches the start of the purpose ID
            const toolBaseId = droppedToolId.replace('-tool', ''); 

            if (dropZoneId.startsWith(toolBaseId)) {
                // Correct Match Logic: +5 Points
                updateScore(5);
                
                // Move the draggable item into the drop zone and lock it
                zone.appendChild(draggedItem);
                draggedItem.setAttribute('draggable', 'false'); // Lock it in place
                draggedItem.classList.remove('draggable-item'); // Stop future dragging
                draggedItem.classList.add('matched-tool'); // Styling for matched item

                // Style the drop zone to show success
                zone.classList.add('matched');

                // Add styling to the tool's original image container
                const draggedTool = draggedItem.closest('.tool-card');
                if (draggedTool) {
                    draggedTool.style.border = '2px solid #33ff33';
                    draggedTool.style.boxShadow = '0 0 10px #33ff33';
                }
                
                // Styling the purpose text
                const purposeText = zone.querySelector('p');
                if (purposeText) {
                     purposeText.style.color = 'var(--color-dark-background)'; 
                     purposeText.style.fontWeight = 'bold';
                }

                checkCompletion();

            } else {
                // Incorrect Match Logic: -1 Point
                updateScore(-1); 
            }
            draggedItem = null; // Reset dragged item after drop attempt
        });
    });

    // --- 3. FINAL COMPLETION LOGIC ---

    // FINAL LEVEL: Create Final Completion Message (replaces the 'Next Level' button)
    function createFinalCompletionMessage() {
        const gameContainer = document.querySelector('.game-container');
        
        // Prevent duplicate final message
        if (document.querySelector('.final-complete-message')) {
            return;
        }

        // We use a div styled like the button for a visual completion message
        const finalMessage = document.createElement('div');
        finalMessage.classList.add('next-level-button', 'final-complete-message'); 
        
        finalMessage.innerHTML = `
            <h2>MISSION SUCCESS: NETWORK MASTER</h2>
            <p style="font-size: 1.1em; margin-top: 10px;">All three floor levels complete! Final Score: ${score}.</p>
            <p style="font-size: 0.9em; margin-top: 5px;">The network is secure. Thank you for your service.</p>
        `;
        
        // Final level aesthetic adjustment
        finalMessage.style.backgroundColor = 'var(--color-primary-neon)';
        finalMessage.style.color = 'var(--color-dark-background)';
        finalMessage.style.textShadow = 'none';
        finalMessage.style.border = '4px solid #FFD700'; // Gold border

        gameContainer.appendChild(finalMessage);
    }
    
    // GAME COMPLETION CHECK 
    function checkCompletion() {
        // Only count items still marked as draggable-item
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
            completionMessage.innerHTML = `<h2>Waa-a-a-hoo!  Good a-job!</p>`;
            gameContainer.appendChild(completionMessage);

            // Add futuristic completion styling
            document.body.style.boxShadow = '0 0 50px var(--color-primary-neon)';
            
            // CALL THE FINAL MESSAGE FUNCTION
            createFinalCompletionMessage();
        }
    }
});