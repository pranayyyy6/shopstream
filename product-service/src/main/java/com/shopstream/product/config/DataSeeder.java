package com.shopstream.product.config;

import com.shopstream.product.model.Product;
import com.shopstream.product.repository.ProductRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.*;

@Component
public class DataSeeder implements CommandLineRunner {

    private final ProductRepository productRepository;

    public DataSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    private static final Map<String, List<String>> PRODUCT_NAMES = Map.of(
            "Electronics", List.of(
                    "iPhone 15 Pro", "Samsung Galaxy S24", "OnePlus 12", "MacBook Air M3",
                    "Dell XPS 15", "Sony WH-1000XM5", "boAt Airdopes 141", "JBL Flip 6",
                    "Apple Watch Series 9", "Noise ColorFit Pro", "Canon EOS R10",
                    "Mi Smart TV 55 inch", "Realme Buds Air 5", "iPad Air 5th Gen",
                    "Asus ROG Laptop", "Sony Alpha A7", "Amazon Echo Dot",
                    "Logitech MX Master 3", "Samsung Galaxy Tab S9", "Sennheiser HD 450BT"
            ),
            "Footwear", List.of(
                    "Nike Air Max 270", "Adidas Ultraboost 22", "Puma RS-X",
                    "Reebok Classic Leather", "Bata Comfort Walk", "Woodland Trekking Boot",
                    "Sketchers Go Walk", "Nike Revolution 6", "Adidas Samba OG",
                    "Crocs Classic Clog", "Red Tape Sneakers", "Campus Running Shoes",
                    "Liberty Force 10", "Asics Gel-Kayano", "New Balance 574"
            ),
            "Clothing", List.of(
                    "Levi's 511 Slim Fit", "Zara Premium Blazer", "H&M Cotton Tee",
                    "Allen Solly Formal Shirt", "Van Heusen Trousers", "US Polo Polo Shirt",
                    "Pepe Jeans Denim Jacket", "Raymond Suit Set", "Jockey Innerwear Pack",
                    "FabIndia Kurta", "Biba Printed Kurti", "W Casual Dress",
                    "Louis Philippe Shirt", "Wrangler Jeans", "Roadster Hoodie"
            ),
            "Kitchen", List.of(
                    "Prestige Mixer Grinder", "Pigeon Pressure Cooker", "Milton Thermosteel Flask",
                    "Cello Insulated Bottle", "Bajaj Induction Cooktop", "Wonderchef Nutri Blend",
                    "Hawkins Pressure Cooker", "Borosil Glass Set", "Tupperware Lunch Box",
                    "Philips Air Fryer", "Butterfly Gas Stove", "Amazon Basics Cookware Set"
            ),
            "Books", List.of(
                    "Atomic Habits", "The Alchemist", "Ikigai", "Rich Dad Poor Dad",
                    "Sapiens", "Think and Grow Rich", "Wings of Fire", "The Power of Now",
                    "Deep Work", "Cracking the Coding Interview", "Clean Code",
                    "Designing Data Intensive Applications", "System Design Interview"
            ),
            "Sports", List.of(
                    "Yonex Badminton Racket", "SG Cricket Bat", "Cosco Football",
                    "Nivia Volleyball", "Decathlon Yoga Mat", "Boldfit Dumbbell Set",
                    "Strauss Resistance Band", "Spinway Yoga Mat", "Nivia Basketball",
                    "Cockatoo Skipping Rope", "Hero Cycle", "Firefox Mountain Bike"
            ),
            "Beauty", List.of(
                    "Lakme 9 to 5 Lipstick", "Maybelline Foundation", "Nivea Body Lotion",
                    "Mamaearth Face Wash", "WOW Skin Science Shampoo", "Plum Vitamin C Serum",
                    "Forest Essentials Cream", "Sugar Cosmetics Lip Gloss", "Dove Body Wash",
                    "Himalaya Neem Face Wash", "Biotique Sunscreen", "Lotus Herbals Cream"
            )
    );

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) return; // don't reseed

        Random random = new Random();
        List<Product> products = new ArrayList<>();

        for (Map.Entry<String, List<String>> entry : PRODUCT_NAMES.entrySet()) {
            String category = entry.getKey();
            List<String> names = entry.getValue();

            // Repeat the curated list with price/stock variation to
            // reach good catalog volume without ugly "Variant N" suffixes
            for (int repeat = 0; repeat < 15; repeat++) {
                for (String baseName : names) {
                    BigDecimal price = BigDecimal.valueOf(
                            500 + random.nextInt(150000));
                    int stock = random.nextInt(200) + 1;

                    products.add(Product.builder()
                            .name(baseName)
                            .category(category)
                            .price(price)
                            .stockQuantity(stock)
                            .description("Premium quality " + baseName +
                                    " — best in class performance and value.")
                            .build());
                }
            }
        }

        productRepository.saveAll(products);
        System.out.println("Seeded " + products.size() + " products across "
                + PRODUCT_NAMES.size() + " categories");
    }
}