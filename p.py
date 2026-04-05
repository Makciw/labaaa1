class DataBase:
    def __init__(self, db_name):
        self.db_name = db_name
        self.employees = {
            1: ["inspector1", "Иванов И.И.", "Инспектор", 1, 1],
            2: ["chief1", "Петров П.П.", "Начальник смены", 2, 1],
            3: ["admin1", "Сидоров А.А.", "Администратор", 3, 0]
        }
        self.infrastructure_objects = {
            1: ["gate", "Шлагбаум 1", "ул. Ленина 1", 1],
            2: ["entrance", "Подъезд 5", "ул. Ленина 3", 1],
            3: ["parking", "Парковка 2", "ул. Ленина 5", 1],
            4: ["gate", "Шлагбаум 2", "ул. Мира 10", 2]
        }
        self.incidents = {
            1: ["2024-03-29 10:00", 1, "Нарушение доступа", "Проезд без пропуска", "Открыт", 1]
        }
        self.incidents_count = 1

    def add_incident(self, date, object_id, incident_type, description, reporter_id):
        new_incident_id = self.incidents_count + 1
        self.incidents[new_incident_id] = [
            date, object_id, incident_type, description, "Открыт", reporter_id
        ]
        self.incidents_count += 1
        return new_incident_id

    def update_incident(self, id, new_date, new_type, new_description, new_status):
        if id in self.incidents:
            self.incidents[id][0] = new_date
            self.incidents[id][2] = new_type
            self.incidents[id][3] = new_description
            self.incidents[id][4] = new_status
            return True
        return False

    def get_incident(self, id):
        if id in self.incidents:
            return self.incidents[id]
        return None

    def get_all_incidents(self):
        return self.incidents

    def get_employee_by_login(self, login):
        for emp_id, emp_data in self.employees.items():
            if emp_data[0] == login:
                return emp_id, emp_data
        return None, None

    def get_object_name(self, object_id):
        if object_id in self.infrastructure_objects:
            return self.infrastructure_objects[object_id][1]
        return "Неизвестный объект"

    def get_all_objects(self):
        return self.infrastructure_objects

class SecurityManagement:
    def __init__(self, db_name):
        self.db = DataBase(db_name)

    def login(self, login, password):
        user_id, emp_data = self.db.get_employee_by_login(login)
        if user_id and password == "pass123":
            return user_id, emp_data[2], emp_data[3], emp_data[4]
        return None, None, None, None

    def view_incidents(self, user_id, access_level, sector):
        if user_id not in self.db.employees:
            return "Пользователь не найден"

        all_incidents = self.db.get_all_incidents()

        if access_level == 1:
            return {
                k: v for k, v in all_incidents.items()
                if v[5] == user_id
            }
        else:
            return all_incidents

    def create_incident(self, date, object_id, incident_type, description, reporter_id):
        if object_id not in self.db.infrastructure_objects:
            return False, "Объект не найден"
        new_id = self.db.add_incident(
            date, object_id, incident_type, description, reporter_id
        )
        return True, new_id

    def edit_incident(self, incident_id, new_date, new_type, new_description, new_status):
        success = self.db.update_incident(
            incident_id, new_date, new_type, new_description, new_status
        )
        return success

    def get_object_name(self, object_id):
        return self.db.get_object_name(object_id)

class InteractionMenu:

    def __init__(self, db_name):
        self.management_system = SecurityManagement(db_name)
        self.logged_in = False
        self.current_user_id = None
        self.current_position = None
        self.current_access_level = None
        self.current_sector = None

    def start_menu(self):
        while True:
            print(" СИСТЕМА БЕЗОПАСНОСТИ ЖИЛЫХ КОМПЛЕКСОВ")
            print("1. Войти в систему")
            print("2. Просмотреть инциденты")
            print("3. Добавить инцидент")
            print("4. Обновить инцидент")
            print("5. Просмотреть инцидент по ID")
            print("6. Выйти")

            action = input("Введите ваш выбор: ")

            if action == "1":
                self.login_menu()
            elif action == "2":
                self.view_incidents_menu()
            elif action == "3":
                self.add_incident_menu()
            elif action == "4":
                self.update_incident_menu()
            elif action == "5":
                self.view_incident_by_id_menu()
            elif action == "6":
                print("\nДо свидания!")
                break
            else:
                print("\nНеверный выбор, попробуйте снова.")

    def login_menu(self):
        if self.logged_in:
            print("\nВы уже вошли в систему!")
            return

        print("\n АВТОРИЗАЦИЯ ")
        login = input("Введите логин (например, inspector1): ")
        password = input("Введите пароль: ")

        user_id, position, access_level, sector = self.management_system.login(login, password)

        if user_id:
            self.logged_in = True
            self.current_user_id = user_id
            self.current_position = position
            self.current_access_level = access_level
            self.current_sector = sector
            print(f"\nДобро пожаловать, {position}!")
            print(f"Уровень доступа: {access_level}")
        else:
            print("\nНеверные учетные данные, попробуйте снова.")

    def view_incidents_menu(self):
        if not self.logged_in:
            print("\nСначала войдите в систему!")
            return

        incidents = self.management_system.view_incidents(
            self.current_user_id,
            self.current_access_level,
            self.current_sector
        )

        if incidents == "Пользователь не найден":
            print("\nПользователь не найден.")
        elif not incidents:
            print("\nНет инцидентов для отображения.")
        else:
            print("\n" + "=" * 60)
            print("                  СПИСОК ИНЦИДЕНТОВ")
            print("=" * 60)
            for incident_id, incident_data in incidents.items():
                object_name = self.management_system.get_object_name(incident_data[1])
                print(f"ID: {incident_id}")
                print(f"  Дата: {incident_data[0]}")
                print(f"  Объект: {object_name}")
                print(f"  Тип: {incident_data[2]}")
                print(f"  Описание: {incident_data[3]}")
                print(f"  Статус: {incident_data[4]}")
                print("-" * 60)

    def add_incident_menu(self):
        if not self.logged_in:
            print("\nСначала войдите в систему!")
            return

        print("\n=== ДОБАВЛЕНИЕ ИНЦИДЕНТА ===")
        date = input("Введите дату и время (ГГГГ-ММ-ДД ЧЧ:ММ): ")

        print("\nДоступные объекты:")
        objects = self.management_system.db.get_all_objects()
        for obj_id, obj_data in objects.items():
            print(f"  {obj_id}: {obj_data[1]} ({obj_data[0]})")

        try:
            object_id = int(input("\nВведите ID объекта: "))
            incident_type = input("Введите тип инцидента (Нарушение/Авария/Инцидент): ")
            description = input("Введите описание: ")

            success, result = self.management_system.create_incident(
                date, object_id, incident_type, description, self.current_user_id
            )

            if success:
                print(f"\nИнцидент успешно добавлен! ID: {result}")
            else:
                print(f"\nОшибка: {result}")
        except ValueError:
            print("\nНеверный формат данных!")

    def update_incident_menu(self):
        if not self.logged_in:
            print("\nСначала войдите в систему!")
            return

        print("\n=== ОБНОВЛЕНИЕ ИНЦИДЕНТА ===")
        try:
            incident_id = int(input("Введите ID инцидента для обновления: "))
            new_date = input("Введите новую дату (ГГГГ-ММ-ДД ЧЧ:ММ): ")
            new_type = input("Введите новый тип: ")
            new_description = input("Введите новое описание: ")
            new_status = input("Введите новый статус (Открыт/В работе/Закрыт): ")

            success = self.management_system.edit_incident(
                incident_id, new_date, new_type, new_description, new_status
            )

            if success:
                print(f"\nИнцидент {incident_id} успешно обновлён!")
            else:
                print(f"\nИнцидент {incident_id} не найден!")
        except ValueError:
            print("\nНеверный формат данных!")

    def view_incident_by_id_menu(self):
        if not self.logged_in:
            print("\nСначала войдите в систему!")
            return

        try:
            incident_id = int(input("\nВведите ID инцидента для просмотра: "))
            incident = self.management_system.db.get_incident(incident_id)

            if incident:
                object_name = self.management_system.get_object_name(incident[1])
                print("\n" + "=" * 60)
                print(f"              ИНЦИДЕНТ ID: {incident_id}")
                print("=" * 60)
                print(f"Дата: {incident[0]}")
                print(f"Объект: {object_name}")
                print(f"Тип: {incident[2]}")
                print(f"Описание: {incident[3]}")
                print(f"Статус: {incident[4]}")
                print(f"ID ответственного: {incident[5]}")
                print("=" * 60)
            else:
                print(f"\nИнцидент {incident_id} не найден.")
        except ValueError:
            print("\nНеверный формат данных!")

if __name__ == "__main__":
    db_name = "security_residential_complex"
    interaction_menu = InteractionMenu(db_name)
    interaction_menu.start_menu()