export async function getStock(itemId) {
    console.log("Fetching Stocks...");
    const stock = {
        1: 20,
        2: 15,
        3: 30,
        4: 25
    };
    return stock[itemId];
}