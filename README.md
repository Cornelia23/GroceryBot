# Grocery-Bot

## Project Details
    -GroceryBot is a web application designed to streamline grocery shopping by allowing users to search for items and compare prices across major retailers, such as Amazon and Walmart. The application fetches real-time product data using RapidAPI and provides a consolidated list of options to help users find the best deals on their desired items. Users can search for specific products, view their details, and make informed shopping decisions.


## Design Choices
    -Frontend: Built using React for a dynamic and responsive user interface, providing real-time search functionality and displaying results in an organized manner.

    -Backend: Implemented with Java for handling API calls to RapidAPI endpoints for Amazon and Walmart. Combined responses are processed and sent to the frontend.

    -API Integration: RapidAPI endpoints were used for fetching product data from Amazon and Walmart. A custom backend aggregates and structures this data.

    -Error Handling: Integrated error handling at both frontend and backend levels to ensure robustness and user feedback in case of failed API requests.

    -Scalability: Modular design allows for easy addition of more retailers or new features in the future.

## Errors/Bugs
    -None

## Tests
    -Verified API responses to ensure data from Amazon and Walmart endpoints are fetched and combined correctly.

    -Tested the backend logic for parsing and formatting JSON responses.

    -Simulated user searches on the frontend to ensure the correct display of results.

    -Conducted stress testing to validate the application’s performance under multiple simultaneous queries.

    -Tested error handling for invalid inputs and failed API requests.

## How to
    -Clone the repository:

        git clone https://github.com/your-repo/grocerybot.git

    -Navigate to the project directory:

        cd grocerybot

    -Install frontend dependencies:

        cd frontend
        npm install

    -Configure the backend:

        Add your RapidAPI key and host information in the backend configuration file.

    -Start the backend server:

        cd backend
        ./gradlew run

    -Start the frontend application:

        cd frontend
        npm start

    -Open the application in your browser at http://localhost:3000.

    -Enter a product name in the search bar and click the search button to view results from Amazon and Walmart. Easily add products to your cart and allow the website to access your location in order to view nearby stores.

## Collaboration
    -OpenAI. (2023). ChatGPT (September 24 version) [Large language model]. https://chatgpt.com/
    -Note on usage: We used the LLM to debug errors and refine logic for combining API responses
