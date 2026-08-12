from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import os
import time

# Define constants
LOGIN_URL = "http://localhost:3001"
DASHBOARD_URL = "http://localhost:3001/user-dashboard"
DETAILS_URL = "http://localhost:3001/all-views"
# Set these to a real passenger account on your Firebase project before running.
EMAIL = os.environ["TEST_PASSENGER_EMAIL"]
PASSWORD = os.environ["TEST_PASSENGER_PASSWORD"]

# Initialize the WebDriver
driver = webdriver.Chrome()

def login(email, password):
    driver.get(LOGIN_URL)
    try:
        print("Current URL:", driver.current_url)
        email_input = WebDriverWait(driver, 20).until(EC.presence_of_element_located((By.ID, "username")))
        email_input.send_keys(email)
        
        password_input = driver.find_element(By.ID, "password")
        password_input.send_keys(password)
        
        password_input.send_keys(Keys.RETURN)
        
        WebDriverWait(driver, 20).until(EC.url_to_be(DASHBOARD_URL))
        print("Login test passed.")
    except Exception as e:
        print("An error occurred during login:", e)
        driver.quit()
        raise

def navigate_to_book_a_flight():
    try:
        book_flight_button = WebDriverWait(driver, 10).until(EC.element_to_be_clickable((By.XPATH, "//button[text()='Book a Flight']")))
        book_flight_button.click()
        WebDriverWait(driver, 10).until(EC.url_to_be("http://localhost:3001/book"))
        print("Navigate to Book A Flight test passed.")
    except Exception as e:
        print("An error occurred during navigation to Book A Flight:", e)
        driver.quit()
        raise

def check_remaining_balance():
    try:
        balance_element = WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.XPATH, "//p[contains(text(), 'Remaining Balance:')]")))
        balance_text = balance_element.text
        return balance_text
    except Exception as e:
        print("An error occurred while checking remaining balance:", e)
        driver.quit()
        raise

def add_to_balance(amount, initial_balance):
    add_balance_button = WebDriverWait(driver, 10).until(EC.element_to_be_clickable((By.XPATH, "//button[text()='Add to Balance']")))
    add_balance_button.click()
    try:
        modal_input = WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.ID, "balanceInput")))
        modal_input.send_keys(str(amount))
        
        add_button = driver.find_element(By.XPATH, "//button[text()='Add']")
        add_button.click()
        
        updated = False
        for _ in range(10):  
            time.sleep(1)  
            new_balance_element = WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.XPATH, "//p[contains(text(), 'Remaining Balance:')]")))
            new_balance_text = new_balance_element.text
            if new_balance_text != initial_balance:
                updated = True
                break
        if not updated:
            raise Exception("Balance did not update as expected")
        print(f"Add to Balance test passed. Previous Balance: {initial_balance}, New Balance: {new_balance_text}")
        return new_balance_text
    except Exception as e:
        print("An error occurred during add to balance:", e)
        driver.quit()
        raise

def see_flight_details():
    try:
        see_details_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.XPATH, "//button[contains(text(), 'See Details')]"))
        )
        see_details_button.click()
        WebDriverWait(driver, 10).until(EC.url_to_be(DETAILS_URL))
        print("See Flight Details and Tabular View test passed.")
    except Exception as e:
        print("An error occurred while navigating to flight details:", e)
        driver.quit()
        raise

def test_extended_view():
    try:
        extended_view_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.XPATH, "//div[text()='Extended View']"))
        )
        print("Extended View button found, attempting to click.")
        driver.execute_script("arguments[0].click();", extended_view_button)

        # Wait for the extended view content to be visible
        WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.XPATH, "//th[text()='CFL977KL']"))
        )
        print("Extended View test passed.")
    except Exception as e:
        print("An error occurred during Extended View test:", e)
        driver.quit()
        raise

def test_export_button():
    try:
        export_button = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.XPATH, "//div[text()='Export']"))
        )
        print("Export button found, attempting to click.")
        export_button.click()

        # Wait a few seconds to ensure the download starts
        time.sleep(5)

        print("Export button test passed. Download should have started.")
    except Exception as e:
        print("An error occurred during the Export button test:", e)
        driver.quit()
        raise

def test_plane_view():
    try:
        plane_view_button = WebDriverWait(driver, 10).until(EC.element_to_be_clickable((By.XPATH, "//div[text()='Plane View']")))
        driver.execute_script("arguments[0].click();", plane_view_button)

        plane_image = WebDriverWait(driver, 10).until(EC.presence_of_element_located((By.XPATH, "//img[contains(@alt, 'plane')]")))
       

        print("Plane View test passed.")
    except Exception as e:
        print("An error occurred during Plane View test:", e)
        print("Current URL after error:", driver.current_url)
        print("Page source after error:")
        print(driver.page_source)
        driver.quit()
        raise

def main():
    try:
        login(EMAIL, PASSWORD)
        time.sleep(2)
        navigate_to_book_a_flight()
        time.sleep(2)
        driver.get(DASHBOARD_URL)
        time.sleep(2)
        initial_balance = check_remaining_balance()
        new_balance = add_to_balance(100, initial_balance)  # Example amount to add
        
        assert new_balance != initial_balance, "Balance did not update as expected"
        
        final_balance = check_remaining_balance()
        assert final_balance == new_balance, "Final balance does not match expected new balance"
        time.sleep(2)
        see_flight_details()
        time.sleep(5) 
        test_extended_view()
        time.sleep(3) 
        test_export_button()
        time.sleep(1) 
        test_plane_view()
        time.sleep(3)
        print("All tests passed.")
    except Exception as e:
        print("An error occurred:", e)
    finally:
        driver.quit()  # Automatically close the browser after all tests

if __name__ == "__main__":
    main()
