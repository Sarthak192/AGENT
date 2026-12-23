export async function getMenu() {
    console.log("Fetching menu items...");
    return [
        {
            id: 1,
            name: "Paneer Roll",
            description: "A delicious roll filled with spiced paneer and fresh vegetables.",
            price: "₹150"
        },
        {
            id: 2,
            name: "Chicken Biryani",
            description: "Aromatic basmati rice cooked with tender chicken and spices.",
            price: "₹250"
        },
        {
            id: 3,
            name: "Veggie Burger",
            description: "A wholesome burger made with a vegetable patty and fresh toppings.",
            price: "₹120"
        },
        {
            id: 4,
            name: "Mango Lassi",
            description: "A refreshing yogurt-based mango drink.",
            price: "₹80"
        }
    ];
}