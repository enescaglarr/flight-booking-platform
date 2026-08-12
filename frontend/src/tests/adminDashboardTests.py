from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import os
import time

driver = webdriver.Chrome()

# Define constants
LOGIN_URL = "http://localhost:3001"
ADMIN_URL = "http://localhost:3001/admin"
# Set these to a real admin account on your Firebase project before running.
EMAIL = os.environ["TEST_ADMIN_EMAIL"]
PASSWORD = os.environ["TEST_ADMIN_PASSWORD"]
dropdown_open = False

def login_as_admin(email, password):
    driver.get(LOGIN_URL)
    try:
        print("Current URL:", driver.current_url)
        email_input = WebDriverWait(driver, 20).until(EC.presence_of_element_located((By.ID, "username")))
        email_input.send_keys(email)
        password_input = driver.find_element(By.ID, "password")
        password_input.send_keys(password)
        password_input.send_keys(Keys.RETURN)
        WebDriverWait(driver, 20).until(EC.url_to_be(ADMIN_URL))
        print("Admin login test passed.")
    except Exception as e:
        print("An error occurred during admin login:", e)
        driver.quit()
        raise

def retrieve_flight_information():
    try:
        WebDriverWait(driver, 30).until(
            EC.presence_of_element_located((By.XPATH, "//td[contains(text(), 'SU8788')]"))
        )
        print("Flight information retrieving passed.")
    except Exception as e:
        print("An error occurred while retrieving flight information:", e)
        driver.quit()
        raise

def ensure_dropdown_open():
    global dropdown_open
    if not dropdown_open:
        try:
            dropdown_summary = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.XPATH, "//summary[contains(@class, 'btn')]"))
            )
            dropdown_summary.click()
            dropdown_open = True
            print("Dropdown opened.")
        except Exception as e:
            print("An error occurred while opening the dropdown:", e)
            driver.quit()
            raise

def ensure_dropdown_close():
    global dropdown_open
    if dropdown_open:
        try:
            dropdown_summary = WebDriverWait(driver, 10).until(
                EC.element_to_be_clickable((By.XPATH, "//summary[contains(@class, 'btn')]"))
            )
            dropdown_summary.click()
            dropdown_open = False
            print("Dropdown closed.")
        except Exception as e:
            print("An error occurred while closing the dropdown:", e)
            driver.quit()
            raise

def select_option(option_text):
    try:
        ensure_dropdown_open()
        option_to_select = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.XPATH, f"//a[contains(text(), '{option_text}')]"))
        )
        option_to_select.click()
        print(f"Selected {option_text} option.")
    except Exception as e:
        print(f"An error occurred while selecting {option_text} option:", e)
        driver.quit()
        raise

def retrieve_passenger_information():
    select_option('Passenger')
    try:
        WebDriverWait(driver, 30).until(
            EC.presence_of_element_located((By.XPATH, "//td[contains(text(), 'URA825ME')]"))
        )
        print("Passenger information retrieving passed.")
    except Exception as e:
        print("An error occurred while retrieving passenger information:", e)
        driver.quit()
        raise

def retrieve_cabin_crew_information():
    select_option('Cabin Crew')
    try:
        WebDriverWait(driver, 30).until(
            EC.presence_of_element_located((By.XPATH, "//td[contains(text(), 'C-22723')]"))
        )
        print("Cabin crew information retrieving passed.")
    except Exception as e:
        print("An error occurred while retrieving cabin crew information:", e)
        driver.quit()
        raise

def retrieve_flight_crew_information():
    select_option('Flight Crew')
    try:
        WebDriverWait(driver, 30).until(
            EC.presence_of_element_located((By.XPATH, "//td[contains(text(), 'P-67137')]"))
        )
        print("Flight crew information retrieving passed.")
    except Exception as e:
        print("An error occurred while retrieving flight crew information:", e)
        driver.quit()
        raise

def search_and_verify_flight(destination, expected_code):
    select_option('Flights')
    ensure_dropdown_close()
    try:
        search_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.XPATH, "//input[@placeholder='Search']"))
        )
        search_input.clear()
        search_input.send_keys(destination)
        search_input.send_keys(Keys.RETURN)
        WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.XPATH, f"//td[contains(text(), '{expected_code}')]"))
        )
        print(f"Flight search test passed for destination {destination}.")
    except Exception as e:
        print(f"An error occurred during flight search for destination {destination}: {e}")
        driver.quit()
        raise

def search_and_verify_name(search_term, entity_type, expected_name):
    select_option(entity_type)
    ensure_dropdown_close()
    try:
        search_input = WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.XPATH, "//input[@placeholder='Search']"))
        )
        search_input.clear()
        search_input.send_keys(search_term)
        search_input.send_keys(Keys.RETURN)
        WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.XPATH, f"//td[contains(text(), '{expected_name}')]"))
        )
        print(f"{entity_type} search test passed for name {search_term}.")
    except Exception as e:
        print(f"An error occurred during {entity_type} search for name {search_term}: {e}")
        driver.quit()
        raise



def main():
    try:
        login_as_admin(EMAIL, PASSWORD)
        time.sleep(2) 
        retrieve_flight_information()
        time.sleep(2) 
        retrieve_passenger_information()
        time.sleep(2)  # Add wait before proceeding to the next test
        retrieve_cabin_crew_information()
        time.sleep(2)  # Add wait before proceeding to the next test
        retrieve_flight_crew_information()
        
        # Search tests
        search_and_verify_flight("Nanjing", "NKG")
        time.sleep(2) 
        search_and_verify_name("John ", "Passenger", "John Cassin")
        time.sleep(2) 
        search_and_verify_name("Thad ", "Cabin Crew", "Thad Kris")
        time.sleep(2) 
        search_and_verify_name("Arturo ", "Flight Crew", "Arturo Johnston")
        time.sleep(2) 
        print("Passed all search tests.")
        

        print("All admin page tests passed.")
    except Exception as e:
        print("An error occurred:", e)
    finally:
        driver.quit()  # Automatically close the browser after all tests

if __name__ == "__main__":
    main()
