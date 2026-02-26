import streamlit as st

# ================= NODE =================
class Node:
    def __init__(self, question=None, condition=None):
        self.question = question
        self.condition = condition
        self.yes = None
        self.no = None
        self.is_leaf = False
        self.answer = None


# ================= HELPERS =================
def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True


# ================= BUILD TREE =================
def build_tree():
    root = Node("Is it a prime number?", is_prime)

    # -------- PRIME SIDE --------
    root.yes = Node("Is it less than or equal to 5?", lambda n: n <= 5)
    root.yes.yes = Node("Is it even?", lambda n: n % 2 == 0)

    # [2]
    root.yes.yes.yes = Node()
    root.yes.yes.yes.is_leaf = True
    root.yes.yes.yes.answer = 2

    # [3,5]
    root.yes.yes.no = Node("Is it divisible by 3?", lambda n: n % 3 == 0)

    root.yes.yes.no.yes = Node()
    root.yes.yes.no.yes.is_leaf = True
    root.yes.yes.no.yes.answer = 3

    root.yes.yes.no.no = Node()
    root.yes.yes.no.no.is_leaf = True
    root.yes.yes.no.no.answer = 5

    # [7]
    root.yes.no = Node()
    root.yes.no.is_leaf = True
    root.yes.no.answer = 7

    # -------- NON-PRIME SIDE --------
    root.no = Node("Is it even?", lambda n: n % 2 == 0)

    # [4,6,8,10]
    root.no.yes = Node("Is it divisible by 4?", lambda n: n % 4 == 0)

    # [4,8]
    root.no.yes.yes = Node("Is it divisible by 8?", lambda n: n % 8 == 0)

    root.no.yes.yes.yes = Node()
    root.no.yes.yes.yes.is_leaf = True
    root.no.yes.yes.yes.answer = 8

    root.no.yes.yes.no = Node()
    root.no.yes.yes.no.is_leaf = True
    root.no.yes.yes.no.answer = 4

    # [6,10]
    root.no.yes.no = Node("Is it divisible by 3?", lambda n: n % 3 == 0)

    root.no.yes.no.yes = Node()
    root.no.yes.no.yes.is_leaf = True
    root.no.yes.no.yes.answer = 6

    root.no.yes.no.no = Node()
    root.no.yes.no.no.is_leaf = True
    root.no.yes.no.no.answer = 10

    # [1,9]
    root.no.no = Node("Is it divisible by 9?", lambda n: n % 9 == 0)

    root.no.no.yes = Node()
    root.no.no.yes.is_leaf = True
    root.no.no.yes.answer = 9

    root.no.no.no = Node()
    root.no.no.no.is_leaf = True
    root.no.no.no.answer = 1

    return root


# ================= STREAMLIT UI =================
st.set_page_config(page_title="Decision Tree Guessing Game", layout="centered")
st.title("🎯 Decision Tree Number Guessing (1–10)")
st.write("Think of a number between **1 and 10**. I will guess it!")

# -------- Session State --------
if "node" not in st.session_state:
    st.session_state.node = build_tree()
    st.session_state.remaining = list(range(1, 11))

node = st.session_state.node
remaining = st.session_state.remaining

# -------- Display --------
if node.is_leaf:
    st.success(f"🎉 The number you guessed is **{node.answer}**")

    if st.button("🔁 Restart Game"):
        st.session_state.clear()
        st.rerun()

else:
    st.subheader(node.question)
    st.write("📌 Remaining possible numbers:", remaining)

    col1, col2 = st.columns(2)

    if col1.button("YES"):
        st.session_state.remaining = list(filter(node.condition, remaining))
        st.session_state.node = node.yes
        st.rerun()

    if col2.button("NO"):
        st.session_state.remaining = list(
            filter(lambda x: not node.condition(x), remaining)
        )
        st.session_state.node = node.no
        st.rerun()
