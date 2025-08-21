document.addEventListener('DOMContentLoaded', () => {

    const farmGrid = document.getElementById('farm-grid');
    const moneyDisplay = document.getElementById('money-display');
    const nextDayBtn = document.getElementById('next-day-btn');
    const toolButtons = document.querySelectorAll('.tool');
    const seedOptions = document.querySelectorAll('.seed-option');

    const GRID_SIZE = 12;

    const PLANT_DATA = {
        cenoura: { daysToGrow: 2, stages: 4, value: 25 },
        trigo:   { daysToGrow: 1, stages: 4, value: 10 },
        tomate:  { daysToGrow: 3, stages: 4, value: 50 }
    };

    let gameState = {
        money: 100,
        selectedTool: 'none',
        selectedSeed: 'none',
        grid: []
    };

    function initializeGrid() {
        for (let row = 0; row < GRID_SIZE; row++) {
            gameState.grid[row] = [];
            for (let col = 0; col < GRID_SIZE; col++) {
                const cell = document.createElement('div');
                cell.classList.add('grid-cell');
                cell.dataset.row = row;
                cell.dataset.col = col;

                const randomVal = Math.random();
                let initialState = { type: 'empty' };
                if (randomVal < 0.15) {
                    initialState = { type: 'rock' };
                    cell.classList.add('rock');
                } else if (randomVal < 0.3) {
                    initialState = { type: 'weed' };
                    cell.classList.add('weed');
                }

                gameState.grid[row][col] = initialState;
                farmGrid.appendChild(cell);
            }
        }
        console.log("Canteiro inicializado com sucesso!", gameState.grid);
    }

    function updateMoneyDisplay() {
        moneyDisplay.textContent = gameState.money;
    }

    function updatePlantAppearance(cellElement, plantData) {
        cellElement.style.backgroundImage = `url('assets/${plantData.seed}_estagio_${plantData.stage}.png')`;
        cellElement.classList.remove('tilled');
    }

    toolButtons.forEach(button => {
        button.addEventListener('click', () => {
            document.querySelector('.selected')?.classList.remove('selected');
            button.classList.add('selected');
            gameState.selectedTool = button.dataset.tool;
            gameState.selectedSeed = 'none';
        });
    });

    seedOptions.forEach(seed => {
        seed.addEventListener('click', () => {
            document.querySelector('.selected')?.classList.remove('selected');
            seed.classList.add('selected');
            gameState.selectedSeed = seed.dataset.seed;
            gameState.selectedTool = 'none';
        });
    });

    farmGrid.addEventListener('click', (event) => {
        const clickedCell = event.target;
        if (!clickedCell.classList.contains('grid-cell')) return;

        const row = clickedCell.dataset.row;
        const col = clickedCell.dataset.col;
        const cellData = gameState.grid[row][col];


        if (cellData.type === 'rock' || cellData.type === 'weed') {
            clickedCell.classList.remove(cellData.type);
            cellData.type = 'empty';
            console.log(`Célula [${row}, ${col}] limpa.`);
            return;
        }

        const { selectedTool, selectedSeed } = gameState;

        if (selectedTool === 'hoe' && cellData.type === 'empty') {
            clickedCell.classList.add('tilled');
            cellData.type = 'tilled';
            console.log(`Solo preparado em [${row}, ${col}].`);
        } else if (selectedSeed !== 'none' && cellData.type === 'tilled') {
            plantSeed(clickedCell, row, col);
        } else if (selectedTool === 'water' && cellData.type === 'plant' && !cellData.watered) {
            waterPlant(clickedCell, cellData);
        } else if (selectedTool === 'harvest' && cellData.type === 'plant' && cellData.stage === PLANT_DATA[cellData.seed].stages) {
            harvestPlant(clickedCell, cellData, row, col);
        }
    });
    
    function plantSeed(cellElement, row, col) {
        const seedType = gameState.selectedSeed;
        const plantInfo = PLANT_DATA[seedType];

        gameState.grid[row][col] = {
            type: 'plant',
            seed: seedType,
            stage: 1,
            watered: false,
            daysToGrow: plantInfo.daysToGrow, 
            growthTimer: 0
        };

        updatePlantAppearance(cellElement, gameState.grid[row][col]);
        console.log(`${seedType} plantada em [${row}, ${col}].`);
    }

    function waterPlant(cellElement, cellData) {
        cellData.watered = true;
        cellElement.classList.add('watered');
        console.log(`Planta em [${cellElement.dataset.row}, ${cellElement.dataset.col}] regada.`);
    }

    function harvestPlant(cellElement, cellData, row, col) {
        const plantValue = PLANT_DATA[cellData.seed].value;
        gameState.money += plantValue;
        updateMoneyDisplay();
        console.log(`Você colheu ${cellData.seed} e ganhou ${plantValue}$!`);

        gameState.grid[row][col] = { type: 'tilled' };
        cellElement.style.backgroundImage = 'none';
        cellElement.classList.add('tilled');
    }

    nextDayBtn.addEventListener('click', passDay);

    function passDay() {
        console.log("--- Um novo dia começou! ---");
        for (let row = 0; row < GRID_SIZE; row++) {
            for (let col = 0; col < GRID_SIZE; col++) {
                const cellData = gameState.grid[row][col];
                if (cellData.type !== 'plant') continue;

                const cellElement = document.querySelector(`[data-row='${row}'][data-col='${col}']`);
                const plantInfo = PLANT_DATA[cellData.seed];

                if (!cellData.watered) {
                    killPlant(cellElement, row, col);
                    continue;
                }

                cellData.growthTimer++;
                if (cellData.growthTimer >= cellData.daysToGrow && cellData.stage < plantInfo.stages) {
                    cellData.stage++;
                    cellData.growthTimer = 0;
                    updatePlantAppearance(cellElement, cellData);
                    console.log(`Planta em [${row}, ${col}] cresceu para o estágio ${cellData.stage}.`);
                }

                cellData.watered = false;
                cellElement.classList.remove('watered');
                cellElement.classList.add('tilled'); 
            }
        }
    }

    function killPlant(cellElement, row, col) {
        const plant = gameState.grid[row][col];
        console.log(`A planta ${plant.seed} em [${row}, ${col}] morreu por falta de água.`);
        gameState.grid[row][col] = { type: 'tilled' };
        cellElement.style.backgroundImage = `url('assets/planta_morta.png')`;
    }

    initializeGrid();
    updateMoneyDisplay(); 
});