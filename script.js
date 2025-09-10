 // Configurar data atual
        const today = new Date();
        const days = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
        const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
        
        document.getElementById('currentDate').textContent = 
            `${days[today.getDay()]}, ${today.getDate()} de ${months[today.getMonth()]} de ${today.getFullYear()}`;

        // Configurar imagem motivacional do dia
        function setDailyImage() {
            const dayNames = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
            const currentDay = dayNames[today.getDay()];
            const dailyImage = document.getElementById('daily-image');
            
            dailyImage.src = `${currentDay}.png`;
            dailyImage.alt = `Motivação de ${currentDay}-feira`;
            
            // Adicionar fallback caso a imagem não carregue
            dailyImage.onerror = function() {
                this.src = 'diogo.png'; // Fallback para a imagem padrão
                this.alt = 'Motivação do dia';
            };
        }

        // Dados dos macros
        let consumedMacros = {
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0
        };

        const totalMacros = {
            calories: 1990, // Atualizado para incluir o pré-treino
            protein: 232,   // Atualizado para incluir o pré-treino
            carbs: 120,
            fat: 80         // Atualizado para incluir o pré-treino
        };

        // Armazenar estado das refeições completadas
        let completedMeals = new Set();

        // Carregar dados salvos
        function loadSavedData() {
            const saved = localStorage.getItem('dietProgress');
            if (saved) {
                const data = JSON.parse(saved);
                consumedMacros = data.macros;
                completedMeals = new Set(data.completedMeals || []);
                
                // Restaurar estado das refeições
                completedMeals.forEach(mealId => {
                    const mealSection = document.querySelector(`[id*="${mealId}"]`).closest('.meal-section');
                    const button = mealSection.querySelector('.complete-meal-btn');
                    markMealAsCompleted(mealId, button, false);
                });
                
                updateMacros();
                updateMealStatus();
            }
        }

        // Salvar dados
        function saveData() {
            localStorage.setItem('dietProgress', JSON.stringify({
                macros: consumedMacros,
                completedMeals: Array.from(completedMeals),
                date: new Date().toDateString()
            }));
        }

        // Verificar se é um novo dia
        function checkNewDay() {
            const saved = localStorage.getItem('dietProgress');
            if (saved) {
                const data = JSON.parse(saved);
                if (data.date !== new Date().toDateString()) {
                    localStorage.removeItem('dietProgress');
                    location.reload();
                }
            }
        }

        function toggleMeal(mealId) {
            const content = document.getElementById(mealId + '-content');
            const arrow = content.parentElement.querySelector('.toggle-arrow');
            
            content.classList.toggle('collapsed');
            
            if (content.classList.contains('collapsed')) {
                arrow.style.transform = 'rotate(-90deg)';
            } else {
                arrow.style.transform = 'rotate(0deg)';
            }
        }

        function toggleMealComplete(mealId, event) {
            event.stopPropagation(); // Evita que o clique abra/feche a refeição
            
            const button = event.target;
            const isCompleted = completedMeals.has(mealId);
            
            if (isCompleted) {
                // Desmarcar refeição
                completedMeals.delete(mealId);
                removeMealMacros(mealId);
                markMealAsIncomplete(mealId, button);
            } else {
                // Marcar refeição como completa
                completedMeals.add(mealId);
                addMealMacros(mealId);
                markMealAsCompleted(mealId, button);
            }
            
            updateMacros();
            updateMealStatus();
            saveData();
        }

        function markMealAsCompleted(mealId, button, updateTime = true) {
            const mealSection = button.closest('.meal-section');
            mealSection.classList.add('completed');
            button.classList.add('completed');
            button.textContent = '✓';
            
            // Adicionar horário de conclusão
            if (updateTime) {
                const now = new Date();
                const timeString = now.toLocaleTimeString('pt-BR', {hour: '2-digit', minute: '2-digit'});
                button.title = `Concluída às ${timeString}`;
            }
        }

        function markMealAsIncomplete(mealId, button) {
            const mealSection = button.closest('.meal-section');
            mealSection.classList.remove('completed');
            button.classList.remove('completed');
            button.textContent = '✓';
            button.title = '';
        }

        function addMealMacros(mealId) {
            const mealContent = document.getElementById(mealId + '-content');
            const foodItems = mealContent.querySelectorAll('.food-item');
            
            foodItems.forEach(item => {
                consumedMacros.protein += parseFloat(item.dataset.protein);
                consumedMacros.carbs += parseFloat(item.dataset.carbs);
                consumedMacros.fat += parseFloat(item.dataset.fat);
                consumedMacros.calories += parseFloat(item.dataset.calories);
            });
        }

        function removeMealMacros(mealId) {
            const mealContent = document.getElementById(mealId + '-content');
            const foodItems = mealContent.querySelectorAll('.food-item');
            
            foodItems.forEach(item => {
                consumedMacros.protein -= parseFloat(item.dataset.protein);
                consumedMacros.carbs -= parseFloat(item.dataset.carbs);
                consumedMacros.fat -= parseFloat(item.dataset.fat);
                consumedMacros.calories -= parseFloat(item.dataset.calories);
            });
        }

        function updateMacros() {
            // Atualizar números
            document.getElementById('calories-consumed').textContent = Math.round(consumedMacros.calories);
            document.getElementById('protein-consumed').textContent = Math.round(consumedMacros.protein);
            document.getElementById('carbs-consumed').textContent = Math.round(consumedMacros.carbs);
            document.getElementById('fat-consumed').textContent = Math.round(consumedMacros.fat);
            
            document.getElementById('calories-remaining').textContent = Math.max(0, totalMacros.calories - Math.round(consumedMacros.calories));
            document.getElementById('protein-remaining').textContent = Math.max(0, totalMacros.protein - Math.round(consumedMacros.protein));
            document.getElementById('carbs-remaining').textContent = Math.max(0, totalMacros.carbs - Math.round(consumedMacros.carbs));
            document.getElementById('fat-remaining').textContent = Math.max(0, totalMacros.fat - Math.round(consumedMacros.fat));
            
            // Atualizar barras de progresso
            document.getElementById('calories-bar').style.width = Math.min(100, (consumedMacros.calories / totalMacros.calories) * 100) + '%';
            document.getElementById('protein-bar').style.width = Math.min(100, (consumedMacros.protein / totalMacros.protein) * 100) + '%';
            document.getElementById('carbs-bar').style.width = Math.min(100, (consumedMacros.carbs / totalMacros.carbs) * 100) + '%';
            document.getElementById('fat-bar').style.width = Math.min(100, (consumedMacros.fat / totalMacros.fat) * 100) + '%';
        }

        function updateMealStatus() {
            const meals = ['pre-workout', 'meal1', 'meal2', 'meal3'];
            
            meals.forEach(mealId => {
                const status = document.getElementById(mealId + '-status');
                
                if (completedMeals.has(mealId)) {
                    status.textContent = 'Completa ✓';
                    status.style.background = '#28a745';
                } else {
                    status.textContent = 'Pendente';
                    status.style.background = 'rgba(255,255,255,0.2)';
                }
            });
        }

        function resetDay() {
            if (confirm('Tem certeza que deseja reiniciar o dia? Todos os dados serão perdidos.')) {
                localStorage.removeItem('dietProgress');
                location.reload();
            }
        }

        // Inicializar
        checkNewDay();
        loadSavedData();
        updateMacros();
        updateMealStatus();
        setDailyImage();