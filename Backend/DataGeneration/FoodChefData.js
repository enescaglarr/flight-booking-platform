const { connectToDatabase, executeWithConnection } = require('../DatabaseConnection/sql-connection');

async function assignChefsToFood() {
    try {
        const connection = await connectToDatabase();
        // Query crew members with 'C' att_type
        const crewMembersQuery = "SELECT * FROM CabinCrew WHERE att_type = 'C'";

        connection.query(crewMembersQuery, (error, crewMembersResult) => {
            if (error) {
                console.error('Error executing query:', error);
                return;
            }
            
            const crewMembers = crewMembersResult;
            for (const member of crewMembers) {
                const vegan_halal = `
                    SELECT * FROM Menus 
                    WHERE is_halal = true 
                    AND is_vegan = true
                `;
                
                const nonVegan_halal = `
                    SELECT * FROM Menus 
                    WHERE is_halal = true 
                    AND is_vegan = false
                `;

                const vegan_nonHalal = `
                    SELECT * FROM Menus 
                    WHERE is_halal = false 
                    AND is_vegan = true
                `;
                
                const nonVegan_nonHalal = `
                    SELECT * FROM Menus 
                    WHERE is_halal = false 
                    AND is_vegan = false
                `;

                const queries = [
                    vegan_halal,
                    nonVegan_halal,
                    vegan_nonHalal,
                    nonVegan_nonHalal
                ];
                // console.log("qurying starts")
                console.log("recepie query starts")
                for (const query of queries) {
                    connection.query(query, (error, recipesResult) => {
                        if (error) {
                            console.error('Error executing query:', error);
                            return;
                        }
                        //console.log(recipesResult)
                        const recipes = recipesResult;

                        if (recipes.length === 0) {
                            console.error('No available food/drink within the list.', query);
                            return;
                        }

                        const randomIndex = Math.floor(Math.random() * recipes.length);
                        const selectedFood = recipes[randomIndex];
                        //console.log((selectedFood.menu_id, selectedFood.is_vegan,  selectedFood.is_halal, selectedFood.price))
                        const insertQuery = `
                            INSERT INTO ChefsMenus (chef_id, menu_id) 
                            VALUES (?, ?)`;

                        connection.query(insertQuery, [member.personel_id, selectedFood.menu_id], (error, rows) => {
                            if (error) {
                                console.error('Error executing query:', error);
                                return;
                            }
                            console.log('Insertion successful for personal_id:', member.personel_id);
                        });

                    });
                }
            }
        });

        console.log("Chef-food assignments completed successfully.");
    } catch (error) {
        console.error("Error occurred while assigning chefs to food:", error);
    }
}

// Call the function to assign chefs to food
assignChefsToFood();

