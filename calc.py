import math

def find_coprimes(y):
    coprimes = []
    for x in range(1, y):
        if math.gcd(x, y) == 1:
            coprimes.append(x)
    return coprimes


print(find_coprimes(660))


def find_x(y, z):
    """
    Calculates x such that xy - 1 is divisible by z (xy == 1 mod z),
    assuming y and z are coprime (gcd(y, z) == 1).
    """
    # The built-in pow function handles the Extended Euclidean Algorithm internally
    x = pow(y, -1, z)
    return x

print(find_x(7, 660))


#write a function that encrypts and decrypts using rsa and takes in the words as a parameter plus the public and private keys as numbers 
def rsa_encrypt_decrypt(data, key_e, key_d, n, mode='encrypt'):
    """
    Encrypts or decrypts data using RSA.

    Args:
        data (str or int): The plaintext string for encryption, or the ciphertext integer for decryption.
        key_e (int): The public exponent (e).
        key_d (int): The private exponent (d).
        n (int): The modulus (n).
        mode (str): 'encrypt' to encrypt, 'decrypt' to decrypt.

    Returns:
        int or str: The ciphertext integer if encrypting, or the plaintext string if decrypting.
    """
    if mode == 'encrypt':
        # Convert string to bytes, then to a large integer
        message_bytes = data.encode('utf-8')
        message_int = int.from_bytes(message_bytes, 'big')

        if message_int >= n:
            raise ValueError("Message is too large for the given modulus n.")

        ciphertext_int = pow(message_int, key_e, n)
        return ciphertext_int
    elif mode == 'decrypt':
        # data is the ciphertext integer
        decrypted_int = pow(data, key_d, n)

        # Convert the decrypted integer back to bytes and then to string
        # Determine the byte length needed from the modulus n
        n_byte_length = (n.bit_length() + 7) // 8
        decrypted_bytes = decrypted_int.to_bytes(n_byte_length, 'big').lstrip(b'\x00')
        
        # Handle cases where the original message might have contained leading null bytes
        # or if the integer conversion inherently loses them.
        # A robust RSA implementation would use padding schemes (e.g., OAEP) to manage this.
        # For this simple example, we strip leading zeros and hope for the best.
        
        decrypted_message = decrypted_bytes.decode('utf-8')
        return decrypted_message
    else:
        raise ValueError("Mode must be 'encrypt' or 'decrypt'.")


rsa_encrypt_decrypt("man", 7, 283, 713, mode='encrypt')

